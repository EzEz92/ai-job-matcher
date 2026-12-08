# 後端（Python + FastAPI）
# 啟動方式：npm run dev（前後端一起）或 npm run server（只有後端）

import asyncio
import json
import time
from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel

from mock_data import MOCK_ANALYSIS, MOCK_QUESTIONS, STATUSES

app = FastAPI()

# 模擬 AI 的等待時間（約 1 秒）
AI_DELAY = 1


def error(status: int, message: str):
    # 錯誤一律回傳 { "error": 訊息 }，前端會顯示這段文字
    return JSONResponse(status_code=status, content={"error": message})


# ---------- AI 功能（目前回傳假資料） ----------


class TextBody(BaseModel):
    text: str = ""


# AI 職缺分析：傳入職缺文字，回傳職位名稱、必要技能、加分技能、工作內容
@app.post("/api/analyze")
async def analyze(body: TextBody):
    if not body.text.strip():
        return error(400, "請提供職缺內容")
    await asyncio.sleep(AI_DELAY)
    return MOCK_ANALYSIS


# AI 面試題目：傳入職缺文字，回傳題目和回答方向
@app.post("/api/interview")
async def interview(body: TextBody):
    if not body.text.strip():
        return error(400, "請提供職缺內容")
    await asyncio.sleep(AI_DELAY)
    return {"questions": MOCK_QUESTIONS}


class AdviceBody(BaseModel):
    missing: list[str] = []
    requiredSkills: list[str] = []


# 技能媒合建議：傳入缺少的技能和職缺的必要技能，回傳每項技能的建議
@app.post("/api/match-advice")
async def match_advice(body: AdviceBody):
    await asyncio.sleep(AI_DELAY)
    return {
        "advice": [
            f"{skill} 是必要技能，建議優先學習。"
            if skill in body.requiredSkills
            else f"{skill} 是加分技能，有餘力再補強。"
            for skill in body.missing
        ]
    }


# ---------- 求職進度（存在 server/data/jobs.json） ----------

JOBS_FILE = Path(__file__).parent / "data" / "jobs.json"


def read_jobs():
    if not JOBS_FILE.exists():
        return []
    return json.loads(JOBS_FILE.read_text(encoding="utf-8"))


def write_jobs(jobs):
    JOBS_FILE.parent.mkdir(parents=True, exist_ok=True)
    JOBS_FILE.write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")


def new_id():
    return int(time.time() * 1000)  # 用目前時間（毫秒）當編號


class JobBody(BaseModel):
    company: str = ""
    title: str = ""


@app.get("/api/jobs")
def get_jobs():
    return read_jobs()


@app.post("/api/jobs", status_code=201)
def add_job(body: JobBody):
    company, title = body.company.strip(), body.title.strip()
    if not company or not title:
        return error(400, "請提供公司名稱和職稱")
    job = {"id": new_id(), "company": company, "title": title, "status": STATUSES[0]}
    write_jobs([*read_jobs(), job])
    return job


# 應徵職缺：求職進度裡已有這筆就把狀態改成「已投遞」，沒有就新增一筆「已投遞」
# 已經投遞過（或狀態更後面）就不動
@app.post("/api/jobs/apply")
def apply_job(body: JobBody):
    company, title = body.company.strip(), body.title.strip()
    if not company or not title:
        return error(400, "請提供公司名稱和職稱")
    jobs = read_jobs()
    job = next((j for j in jobs if j["company"] == company and j["title"] == title), None)
    if job is None:
        job = {"id": new_id(), "company": company, "title": title, "status": STATUSES[1]}
        jobs.append(job)
    elif job["status"] == STATUSES[0]:
        job["status"] = STATUSES[1]
    write_jobs(jobs)
    return job


@app.delete("/api/jobs/{job_id}")
def delete_job(job_id: int):
    jobs = read_jobs()
    # 已應徵（狀態不是「尚未投遞」）的職缺不能刪除
    target = next((j for j in jobs if j["id"] == job_id), None)
    if target and target["status"] != STATUSES[0]:
        return error(409, "已應徵的職缺不能刪除")
    write_jobs([j for j in jobs if j["id"] != job_id])
    return Response(status_code=204)
