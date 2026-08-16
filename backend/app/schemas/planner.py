from datetime import date

from pydantic import BaseModel, Field, HttpUrl


class PlannerRequest(BaseModel):
    prompt: str = Field(min_length=10, max_length=2000)
    origin: str | None = Field(default=None, max_length=120)
    startDate: date | None = None
    endDate: date | None = None
    travellers: int = Field(default=1, ge=1, le=20)
    currency: str = Field(default="USD", min_length=3, max_length=3)


class PlannerActivity(BaseModel):
    time: str = Field(max_length=30)
    title: str = Field(max_length=140)
    description: str = Field(default="", max_length=280)
    placeQuery: str = Field(max_length=160)


class PlannerDay(BaseModel):
    day: int = Field(ge=1, le=60)
    title: str = Field(max_length=140)
    place: str = Field(max_length=120)
    activities: list[PlannerActivity] = Field(min_length=1, max_length=8)


class BudgetItem(BaseModel):
    label: str = Field(max_length=80)
    amount: float = Field(ge=0)
    unitCost: float | None = Field(default=None, ge=0)
    quantity: float | None = Field(default=None, ge=0)
    unit: str | None = Field(default=None, max_length=30)


class Citation(BaseModel):
    title: str
    url: HttpUrl


class PlannerDraft(BaseModel):
    title: str = Field(max_length=180)
    summary: str = Field(max_length=600)
    durationDays: int = Field(ge=1, le=60)
    route: str = Field(max_length=240)
    estimatedPerPerson: float = Field(ge=0)
    days: list[PlannerDay] = Field(min_length=1, max_length=60)
    budget: list[BudgetItem] = Field(min_length=1, max_length=6)


class PlannerResult(PlannerDraft):
    id: str
    currency: str
    citations: list[Citation]
    generatedBy: str
