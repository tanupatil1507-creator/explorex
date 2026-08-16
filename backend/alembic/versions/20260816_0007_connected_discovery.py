"""Remove Journal from the product and add nearby home content.

Revision ID: 20260816_0007
Revises: 20260816_0006
"""
from collections.abc import Sequence

from alembic import op

revision: str = "20260816_0007"
down_revision: str | None = "20260816_0006"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute(
        """
        UPDATE content_blocks
        SET value = jsonb_set(
            jsonb_set(
                value,
                '{navigation}',
                COALESCE(
                    (SELECT jsonb_agg(item) FROM jsonb_array_elements(value->'navigation') AS item WHERE item->>'href' <> '/blog'),
                    '[]'::jsonb
                ),
                true
            ),
            '{footerGroups}',
            COALESCE(
                (
                    SELECT jsonb_agg(
                        jsonb_set(
                            group_item,
                            '{links}',
                            COALESCE(
                                (SELECT jsonb_agg(link_item) FROM jsonb_array_elements(group_item->'links') AS link_item WHERE link_item->>'href' <> '/blog'),
                                '[]'::jsonb
                            ),
                            true
                        )
                    )
                    FROM jsonb_array_elements(value->'footerGroups') AS group_item
                ),
                '[]'::jsonb
            ),
            true
        ), updated_at = now()
        WHERE scope = 'site' AND key = 'default' AND locale = 'en'
        """
    )
    op.execute(
        """
        UPDATE content_blocks
        SET value = jsonb_set(
            value,
            '{nearby}',
            '{
              "eyebrow": "Explore close to home",
              "title": "What is around you right now.",
              "description": "Use your location or enter a city to discover live nearby places, attractions and hotels."
            }'::jsonb,
            true
        ), updated_at = now()
        WHERE scope = 'home' AND key = 'default' AND locale = 'en'
        """
    )
    op.execute(
        """
        UPDATE content_blocks
        SET value = jsonb_set(
            value,
            '{reasons}',
            '[
              "Explore destinations and attractions",
              "Create research-backed itineraries",
              "Save favourites and trips to a private account",
              "Browse maintained public routes and nearby places"
            ]'::jsonb,
            true
        ), updated_at = now()
        WHERE scope = 'about' AND key = 'default' AND locale = 'en'
        """
    )
    op.execute("UPDATE content_blocks SET published = false, updated_at = now() WHERE scope = 'journal'")


def downgrade() -> None:
    op.execute("UPDATE content_blocks SET published = true, updated_at = now() WHERE scope = 'journal'")
    op.execute(
        """
        UPDATE content_blocks
        SET value = jsonb_set(
            jsonb_set(
                value,
                '{navigation}',
                (value->'navigation') || '[{"label": "Journal", "href": "/blog"}]'::jsonb,
                true
            ),
            '{footerGroups}',
            (
                SELECT jsonb_agg(
                    CASE WHEN group_item->>'title' = 'Company'
                    THEN jsonb_set(group_item, '{links}', (group_item->'links') || '[{"label": "Travel journal", "href": "/blog"}]'::jsonb, true)
                    ELSE group_item END
                )
                FROM jsonb_array_elements(value->'footerGroups') AS group_item
            ),
            true
        ), updated_at = now()
        WHERE scope = 'site' AND key = 'default' AND locale = 'en'
        """
    )
    op.execute(
        """
        UPDATE content_blocks
        SET value = value - 'nearby', updated_at = now()
        WHERE scope = 'home' AND key = 'default' AND locale = 'en'
        """
    )
    op.execute(
        """
        UPDATE content_blocks
        SET value = jsonb_set(
            value,
            '{reasons}',
            '[
              "Explore destinations and attractions",
              "Create research-backed itineraries",
              "Save favourites and trips to a private account",
              "Browse maintained public routes and journal guides"
            ]'::jsonb,
            true
        ), updated_at = now()
        WHERE scope = 'about' AND key = 'default' AND locale = 'en'
        """
    )
