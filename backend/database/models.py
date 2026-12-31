from sqlalchemy import Column, Integer, String, Float, Boolean, Text
from backend.database.database import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True, nullable=True)
    customer_age = Column(Integer)
    product_price = Column(Float)
    discount_percent = Column(Float)
    product_rating = Column(Float)

    past_purchase_count = Column(Integer)
    past_return_rate = Column(Float)

    delivery_delay_days = Column(Float)
    session_length_minutes = Column(Float)
    num_product_views = Column(Integer)

    device_type = Column(String)
    product_category = Column(String)
    shipping_method = Column(String)
    payment_method = Column(String)

    used_coupon = Column(Boolean)

    return_probability = Column(Float)
    risk_level = Column(String)
    decision = Column(String, default="Pending")
    risk_factors = Column(Text, nullable=True)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )

    password_hash = Column(String, nullable=False)