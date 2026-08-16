"""Add database-managed featured destination queries.

Revision ID: 20260816_0005
Revises: 20260816_0004
"""
from collections.abc import Sequence

from alembic import op

revision: str = "20260816_0005"
down_revision: str | None = "20260816_0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        UPDATE content_blocks
        SET value = jsonb_set(
            value,
            '{featuredDestinationQueries}',
            '["Kyoto, Japan", "Florence, Italy", "Cape Town, South Africa", "Tokyo, Japan", "Rome, Italy", "Paris, France", "Lisbon, Portugal", "Queenstown, New Zealand"]'::jsonb,
            true
        ), updated_at = now()
        WHERE scope = 'home' AND key = 'default' AND locale = 'en'
        """
    )


def downgrade() -> None:
    op.execute(
        """
        UPDATE content_blocks
        SET value = value - 'featuredDestinationQueries', updated_at = now()
        WHERE scope = 'home' AND key = 'default' AND locale = 'en'
        """
    )
