# app/modules/payments/models.py
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import CheckConstraint, ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.common.enums import PaymentMethod, PaymentStatus, pg_enum
from app.database.base import Base, CreatedAtMixin

if TYPE_CHECKING:
    from app.modules.orders.models import Order


class Payment(CreatedAtMixin, Base):
    """One payment attempt. An order can have several (failed, then retried)."""

    __tablename__ = "payments"
    __table_args__ = (CheckConstraint("amount >= 0", name="amount_non_negative"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"), index=True
    )
    method: Mapped[PaymentMethod] = mapped_column(
        pg_enum(PaymentMethod, "payment_method")
    )
    status: Mapped[PaymentStatus] = mapped_column(
        pg_enum(PaymentStatus, "payment_status"),
        default=PaymentStatus.PENDING,
        server_default=PaymentStatus.PENDING.value,
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    transaction_reference: Mapped[Optional[str]] = mapped_column(
        String(100), index=True
    )

    order: Mapped["Order"] = relationship(back_populates="payments")
