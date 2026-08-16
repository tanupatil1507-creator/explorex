"""Persist user trips and search history.

Revision ID: 20260816_0003
Revises: 20260816_0002
"""
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "20260816_0003"
down_revision: str | None = "20260816_0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("trips", sa.Column("source_id", sa.String(255), nullable=True))
    op.execute("UPDATE trips SET source_id = id::text WHERE source_id IS NULL")
    op.alter_column("trips", "source_id", nullable=False)
    op.create_unique_constraint("uq_trips_owner_id", "trips", ["owner_id", "source_id"])
    op.create_table(
        "search_history",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("search_type", sa.String(30), nullable=False),
        sa.Column("origin", sa.String(160), server_default="", nullable=False),
        sa.Column("destination", sa.String(160), server_default="", nullable=False),
        sa.Column("start_date", sa.String(10), server_default="", nullable=False),
        sa.Column("end_date", sa.String(10), server_default="", nullable=False),
        sa.Column("travellers", sa.Integer(), server_default="1", nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_search_history_user_id_users", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_search_history"),
    )
    op.create_index("ix_search_history_user_id", "search_history", ["user_id"])
    op.create_index("ix_search_history_created_at", "search_history", ["created_at"])


def downgrade() -> None:
    op.drop_table("search_history")
    op.drop_constraint("uq_trips_owner_id", "trips", type_="unique")
    op.drop_column("trips", "source_id")
