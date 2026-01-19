from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
JWT_SECRET = os.environ.get("JWT_SECRET", "safarhub-secret-key-2025")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 720

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ========================== MODELS ==========================

# User Models
class UserRole:
    CUSTOMER = "customer"
    VENDOR = "vendor"
    ADMIN = "admin"

class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = UserRole.CUSTOMER
    phone: Optional[str] = None
    language: str = "en"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class UserResponse(BaseModel):
    user: User
    token: str

# Company/Vendor Models
class CompanyCreate(BaseModel):
    name: str
    description: str
    country: str
    logo_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    contact_email: EmailStr
    contact_phone: str

class Company(CompanyCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    owner_id: str
    rating: float = 0.0
    reviews_count: int = 0
    is_verified: bool = False
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Trip Models
class TripCreate(BaseModel):
    title: str
    title_ar: Optional[str] = None
    description: str
    description_ar: Optional[str] = None
    destination: str
    destination_ar: Optional[str] = None
    duration_days: int
    price: float
    currency: str = "USD"
    max_participants: int
    included_services: List[str] = []
    images: List[str] = []
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class Trip(TripCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    available_slots: int
    rating: float = 0.0
    reviews_count: int = 0
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Booking Models
class BookingStatus:
    PENDING = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class BookingCreate(BaseModel):
    trip_id: str
    participants_count: int
    total_amount: float
    customer_notes: Optional[str] = None

class Booking(BookingCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_id: str
    company_id: str
    status: str = BookingStatus.PENDING
    payment_status: str = "pending"
    payment_session_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Review Models
class ReviewCreate(BaseModel):
    target_type: str  # "company" or "trip"
    target_id: str
    rating: float
    comment: str
    comment_ar: Optional[str] = None

class Review(ReviewCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Chat Models
class ChatMessageCreate(BaseModel):
    company_id: str
    message: str

class ChatMessage(ChatMessageCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender_id: str
    sender_name: str
    sender_role: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_read: bool = False

# Payment Models
class PaymentTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    booking_id: str
    session_id: str
    amount: float
    currency: str
    status: str = "pending"
    payment_status: str = "pending"
    user_id: Optional[str] = None
    metadata: Optional[Dict[str, str]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# AI Recommendation Models
class AIRecommendationRequest(BaseModel):
    user_preferences: str
    budget: Optional[float] = None
    destination: Optional[str] = None

# ========================== AUTH HELPERS ==========================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_doc = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user_doc:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user_doc)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

# ========================== AUTH ROUTES ==========================

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_create: UserCreate):
    # Check if user exists
    existing = await db.users.find_one({"email": user_create.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = user_create.model_dump()
    user_dict["password"] = hash_password(user_dict["password"])
    user_obj = User(**{k: v for k, v in user_dict.items() if k != "password"})
    
    doc = user_obj.model_dump()
    doc["password"] = user_dict["password"]
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_token(user_obj.id, user_obj.email, user_obj.role)
    return UserResponse(user=user_obj, token=token)

@api_router.post("/auth/login", response_model=UserResponse)
async def login(login_data: UserLogin):
    user_doc = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user_doc or not verify_password(login_data.password, user_doc["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if isinstance(user_doc["created_at"], str):
        user_doc["created_at"] = datetime.fromisoformat(user_doc["created_at"])
    
    user_obj = User(**{k: v for k, v in user_doc.items() if k != "password"})
    token = create_token(user_obj.id, user_obj.email, user_obj.role)
    return UserResponse(user=user_obj, token=token)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ========================== COMPANY ROUTES ==========================

@api_router.post("/companies", response_model=Company)
async def create_company(company_create: CompanyCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.VENDOR, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="Only vendors can create companies")
    
    company_dict = company_create.model_dump()
    company_obj = Company(**company_dict, owner_id=current_user.id)
    
    doc = company_obj.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.companies.insert_one(doc)
    return company_obj

@api_router.get("/companies", response_model=List[Company])
async def get_companies(
    country: Optional[str] = None,
    is_verified: Optional[bool] = None,
    sort_by: str = "rating"
):
    query = {"is_active": True}
    if country:
        query["country"] = country
    if is_verified is not None:
        query["is_verified"] = is_verified
    
    sort_field = -1 if sort_by in ["rating", "reviews_count"] else 1
    companies = await db.companies.find(query, {"_id": 0}).sort(sort_by, sort_field).to_list(100)
    
    for company in companies:
        if isinstance(company.get("created_at"), str):
            company["created_at"] = datetime.fromisoformat(company["created_at"])
    
    return companies

@api_router.get("/companies/{company_id}", response_model=Company)
async def get_company(company_id: str):
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    if isinstance(company.get("created_at"), str):
        company["created_at"] = datetime.fromisoformat(company["created_at"])
    
    return Company(**company)

@api_router.put("/companies/{company_id}", response_model=Company)
async def update_company(
    company_id: str,
    company_update: CompanyCreate,
    current_user: User = Depends(get_current_user)
):
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    if company["owner_id"] != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_dict = company_update.model_dump()
    await db.companies.update_one({"id": company_id}, {"$set": update_dict})
    
    updated = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if isinstance(updated.get("created_at"), str):
        updated["created_at"] = datetime.fromisoformat(updated["created_at"])
    
    return Company(**updated)

# ========================== TRIP ROUTES ==========================

@api_router.post("/trips", response_model=Trip)
async def create_trip(trip_create: TripCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.VENDOR, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="Only vendors can create trips")
    
    # Get vendor's company
    company = await db.companies.find_one({"owner_id": current_user.id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=400, detail="You must create a company first")
    
    trip_dict = trip_create.model_dump()
    trip_obj = Trip(**trip_dict, company_id=company["id"], available_slots=trip_create.max_participants)
    
    doc = trip_obj.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.trips.insert_one(doc)
    return trip_obj

@api_router.get("/trips", response_model=List[Trip])
async def get_trips(
    company_id: Optional[str] = None,
    destination: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: str = "created_at"
):
    query = {"is_active": True}
    if company_id:
        query["company_id"] = company_id
    if destination:
        query["destination"] = {"$regex": destination, "$options": "i"}
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        query.setdefault("price", {})["$lte"] = max_price
    
    sort_field = -1 if sort_by in ["rating", "reviews_count", "created_at"] else 1
    trips = await db.trips.find(query, {"_id": 0}).sort(sort_by, sort_field).to_list(100)
    
    for trip in trips:
        if isinstance(trip.get("created_at"), str):
            trip["created_at"] = datetime.fromisoformat(trip["created_at"])
    
    return trips

@api_router.get("/trips/{trip_id}", response_model=Trip)
async def get_trip(trip_id: str):
    trip = await db.trips.find_one({"id": trip_id}, {"_id": 0})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    if isinstance(trip.get("created_at"), str):
        trip["created_at"] = datetime.fromisoformat(trip["created_at"])
    
    return Trip(**trip)

@api_router.put("/trips/{trip_id}", response_model=Trip)
async def update_trip(
    trip_id: str,
    trip_update: TripCreate,
    current_user: User = Depends(get_current_user)
):
    trip = await db.trips.find_one({"id": trip_id}, {"_id": 0})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    company = await db.companies.find_one({"id": trip["company_id"]}, {"_id": 0})
    if company["owner_id"] != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_dict = trip_update.model_dump()
    await db.trips.update_one({"id": trip_id}, {"$set": update_dict})
    
    updated = await db.trips.find_one({"id": trip_id}, {"_id": 0})
    if isinstance(updated.get("created_at"), str):
        updated["created_at"] = datetime.fromisoformat(updated["created_at"])
    
    return Trip(**updated)

@api_router.delete("/trips/{trip_id}")
async def delete_trip(trip_id: str, current_user: User = Depends(get_current_user)):
    trip = await db.trips.find_one({"id": trip_id}, {"_id": 0})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    company = await db.companies.find_one({"id": trip["company_id"]}, {"_id": 0})
    if company["owner_id"] != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.trips.update_one({"id": trip_id}, {"$set": {"is_active": False}})
    return {"message": "Trip deleted successfully"}

# ========================== BOOKING ROUTES ==========================

@api_router.post("/bookings", response_model=Booking)
async def create_booking(
    booking_create: BookingCreate,
    current_user: User = Depends(get_current_user)
):
    trip = await db.trips.find_one({"id": booking_create.trip_id}, {"_id": 0})
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    if trip["available_slots"] < booking_create.participants_count:
        raise HTTPException(status_code=400, detail="Not enough available slots")
    
    booking_dict = booking_create.model_dump()
    booking_obj = Booking(**booking_dict, customer_id=current_user.id, company_id=trip["company_id"])
    
    doc = booking_obj.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    doc["updated_at"] = doc["updated_at"].isoformat()
    
    await db.bookings.insert_one(doc)
    
    return booking_obj

@api_router.get("/bookings", response_model=List[Booking])
async def get_bookings(current_user: User = Depends(get_current_user)):
    if current_user.role == UserRole.CUSTOMER:
        query = {"customer_id": current_user.id}
    elif current_user.role == UserRole.VENDOR:
        company = await db.companies.find_one({"owner_id": current_user.id}, {"_id": 0})
        if not company:
            return []
        query = {"company_id": company["id"]}
    else:
        query = {}
    
    bookings = await db.bookings.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for booking in bookings:
        if isinstance(booking.get("created_at"), str):
            booking["created_at"] = datetime.fromisoformat(booking["created_at"])
        if isinstance(booking.get("updated_at"), str):
            booking["updated_at"] = datetime.fromisoformat(booking["updated_at"])
    
    return bookings

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str, current_user: User = Depends(get_current_user)):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if isinstance(booking.get("created_at"), str):
        booking["created_at"] = datetime.fromisoformat(booking["created_at"])
    if isinstance(booking.get("updated_at"), str):
        booking["updated_at"] = datetime.fromisoformat(booking["updated_at"])
    
    return Booking(**booking)

@api_router.put("/bookings/{booking_id}/status")
async def update_booking_status(
    booking_id: str,
    status: str,
    current_user: User = Depends(get_current_user)
):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if current_user.role == UserRole.VENDOR:
        company = await db.companies.find_one({"owner_id": current_user.id}, {"_id": 0})
        if not company or company["id"] != booking["company_id"]:
            raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.bookings.update_one(
        {"id": booking_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"message": "Booking status updated"}

# ========================== PAYMENT ROUTES ==========================

@api_router.post("/payments/create-checkout")
async def create_checkout_session(
    booking_id: str,
    origin_url: str,
    current_user: User = Depends(get_current_user)
):
    booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    if booking["customer_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    stripe_api_key = os.environ.get("STRIPE_API_KEY")
    webhook_url = f"{origin_url}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    
    success_url = f"{origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin_url}/payment/cancel"
    
    checkout_request = CheckoutSessionRequest(
        amount=booking["total_amount"],
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "booking_id": booking_id,
            "user_id": current_user.id,
            "source": "safarhub_booking"
        }
    )
    
    session = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    payment_doc = PaymentTransaction(
        booking_id=booking_id,
        session_id=session.session_id,
        amount=booking["total_amount"],
        currency="usd",
        user_id=current_user.id,
        metadata=checkout_request.metadata
    ).model_dump()
    
    payment_doc["created_at"] = payment_doc["created_at"].isoformat()
    payment_doc["updated_at"] = payment_doc["updated_at"].isoformat()
    
    await db.payment_transactions.insert_one(payment_doc)
    
    # Update booking with session ID
    await db.bookings.update_one(
        {"id": booking_id},
        {"$set": {"payment_session_id": session.session_id}}
    )
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/status/{session_id}")
async def get_payment_status(
    session_id: str,
    current_user: User = Depends(get_current_user)
):
    stripe_api_key = os.environ.get("STRIPE_API_KEY")
    webhook_url = f"{os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    
    status_response = await stripe_checkout.get_checkout_status(session_id)
    
    # Check if already processed
    payment = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    
    if payment and payment["payment_status"] == "paid":
        return status_response
    
    # Update payment transaction
    if status_response.payment_status == "paid" and payment:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {
                "$set": {
                    "status": status_response.status,
                    "payment_status": status_response.payment_status,
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )
        
        # Update booking
        booking_id = payment["booking_id"]
        booking = await db.bookings.find_one({"id": booking_id}, {"_id": 0})
        
        if booking and booking["payment_status"] != "paid":
            await db.bookings.update_one(
                {"id": booking_id},
                {
                    "$set": {
                        "payment_status": "paid",
                        "status": BookingStatus.CONFIRMED,
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }
                }
            )
            
            # Update trip available slots
            trip = await db.trips.find_one({"id": booking["trip_id"]}, {"_id": 0})
            if trip:
                new_slots = trip["available_slots"] - booking["participants_count"]
                await db.trips.update_one(
                    {"id": booking["trip_id"]},
                    {"$set": {"available_slots": max(0, new_slots)}}
                )
    
    return status_response

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body_bytes = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    stripe_api_key = os.environ.get("STRIPE_API_KEY")
    webhook_url = f"{os.environ.get('REACT_APP_BACKEND_URL', 'http://localhost:8001')}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=stripe_api_key, webhook_url=webhook_url)
    
    webhook_response = await stripe_checkout.handle_webhook(body_bytes, signature)
    
    return {"status": "success", "event_type": webhook_response.event_type}

# ========================== REVIEW ROUTES ==========================

@api_router.post("/reviews", response_model=Review)
async def create_review(
    review_create: ReviewCreate,
    current_user: User = Depends(get_current_user)
):
    review_dict = review_create.model_dump()
    review_obj = Review(**review_dict, user_id=current_user.id, user_name=current_user.full_name)
    
    doc = review_obj.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.reviews.insert_one(doc)
    
    # Update target rating
    reviews = await db.reviews.find(
        {"target_type": review_create.target_type, "target_id": review_create.target_id},
        {"_id": 0}
    ).to_list(1000)
    
    avg_rating = sum(r["rating"] for r in reviews) / len(reviews)
    collection = db.companies if review_create.target_type == "company" else db.trips
    
    await collection.update_one(
        {"id": review_create.target_id},
        {"$set": {"rating": round(avg_rating, 1), "reviews_count": len(reviews)}}
    )
    
    return review_obj

@api_router.get("/reviews/{target_type}/{target_id}", response_model=List[Review])
async def get_reviews(target_type: str, target_id: str):
    reviews = await db.reviews.find(
        {"target_type": target_type, "target_id": target_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    for review in reviews:
        if isinstance(review.get("created_at"), str):
            review["created_at"] = datetime.fromisoformat(review["created_at"])
    
    return reviews

# ========================== CHAT ROUTES ==========================

@api_router.post("/chat", response_model=ChatMessage)
async def send_chat_message(
    message_create: ChatMessageCreate,
    current_user: User = Depends(get_current_user)
):
    message_dict = message_create.model_dump()
    message_obj = ChatMessage(
        **message_dict,
        sender_id=current_user.id,
        sender_name=current_user.full_name,
        sender_role=current_user.role
    )
    
    doc = message_obj.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.chat_messages.insert_one(doc)
    
    return message_obj

@api_router.get("/chat/{company_id}", response_model=List[ChatMessage])
async def get_chat_messages(
    company_id: str,
    current_user: User = Depends(get_current_user)
):
    messages = await db.chat_messages.find(
        {"company_id": company_id},
        {"_id": 0}
    ).sort("created_at", 1).to_list(1000)
    
    for message in messages:
        if isinstance(message.get("created_at"), str):
            message["created_at"] = datetime.fromisoformat(message["created_at"])
    
    return messages

# ========================== AI RECOMMENDATION ROUTES ==========================

@api_router.post("/ai/recommendations")
async def get_ai_recommendations(
    request: AIRecommendationRequest,
    current_user: User = Depends(get_current_user)
):
    try:
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        session_id = f"user_{current_user.id}_recommendations"
        
        system_message = """You are a helpful travel assistant for SafarHub, a luxury travel marketplace. 
        Provide personalized trip recommendations based on user preferences. 
        Be concise and helpful. Suggest destinations, activities, and travel tips in both English and Arabic if the user prefers Arabic."""
        
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=system_message
        ).with_model("gemini", "gemini-3-flash-preview")
        
        user_message = UserMessage(
            text=f"User preferences: {request.user_preferences}. Budget: {request.budget if request.budget else 'flexible'}. Interested in: {request.destination if request.destination else 'any destination'}"
        )
        
        response = await chat.send_message(user_message)
        
        return {"recommendations": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# ========================== ADMIN ROUTES ==========================

@api_router.put("/admin/companies/{company_id}/verify")
async def verify_company(
    company_id: str,
    is_verified: bool,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin only")
    
    await db.companies.update_one(
        {"id": company_id},
        {"$set": {"is_verified": is_verified}}
    )
    
    return {"message": "Company verification updated"}

@api_router.get("/admin/stats")
async def get_admin_stats(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin only")
    
    users_count = await db.users.count_documents({})
    companies_count = await db.companies.count_documents({})
    trips_count = await db.trips.count_documents({})
    bookings_count = await db.bookings.count_documents({})
    
    return {
        "users": users_count,
        "companies": companies_count,
        "trips": trips_count,
        "bookings": bookings_count
    }

# ========================== ROOT ==========================

@api_router.get("/")
async def root():
    return {"message": "SafarHub API - Luxury Travel Marketplace"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
