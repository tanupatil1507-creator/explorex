"""Replace a featured query that does not resolve to a locality.

Revision ID: 20260816_0006
Revises: 20260816_0005
"""
from collections.abc import Sequence

from alembic import op

revision: str = "20260816_0006"
down_revision: str | None = "20260816_0005"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def replace(old: str, new: str) -> None:
    op.execute(
        f"""
        UPDATE content_blocks
        SET value = jsonb_set(
            value,
            '{{featuredDestinationQueries}}',
            (SELECT jsonb_agg(CASE WHEN item #>> '{{}}' = '{old}' THEN to_jsonb('{new}'::text) ELSE item END)
             FROM jsonb_array_elements(value->'featuredDestinationQueries') AS item),
            true
        ), updated_at = now()
        WHERE scope = 'home' AND key = 'default' AND locale = 'en'
        """
    )


def upgrade() -> None:
    replace("Tokyo, Japan", "Barcelona, Spain")


def downgrade() -> None:
    replace("Barcelona, Spain", "Tokyo, Japan")
