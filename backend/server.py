from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import secrets
from jose import JWTError, jwt
from passlib.context import CryptContext
from openai import AsyncOpenAI

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ.get("JWT_SECRET", "wifi5gs_secret_key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

security = HTTPBearer()

MIKROTIK_HOST = os.environ.get("MIKROTIK_HOST", "186.148.180.58")
MIKROTIK_USER = os.environ.get("MIKROTIK_USER", "app")
MIKROTIK_PASSWORD = os.environ.get("MIKROTIK_PASSWORD", "12345678")
MIKROTIK_PORT = int(os.environ.get("MIKROTIK_PORT", "8728"))

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")
OPENAI_CHAT_MODEL = os.environ.get("OPENAI_CHAT_MODEL", "gpt-4o-mini")
openai_client = AsyncOpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None
    cedula: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    email: str
    name: str
    phone: Optional[str] = None
    cedula: Optional[str] = None
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class PlanInfo(BaseModel):
    id: str
    name: str
    speed: str
    price: str
    features: List[str]


class ChatMessage(BaseModel):
    message: str
    plan_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    activation_code: Optional[str] = None
    requires_info: bool = False
    info_fields: Optional[List[str]] = None


class ActivationCodeResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str
    code: str
    plan_id: str
    plan_name: str
    status: str
    created_at: str
    mikrotik_synced: bool


class UserInfoSubmit(BaseModel):
    name: str
    cedula: str
    phone: str
    plan_id: str


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise credentials_exception

        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise credentials_exception
        return user
    except JWTError:
        raise credentials_exception


def generate_activation_code() -> str:
    return secrets.token_hex(4).upper()


async def create_mikrotik_user(
    username: str, password: str, profile: str = "default"
):
    try:
        import librouteros

        api = librouteros.connect(
            host=MIKROTIK_HOST,
            username=MIKROTIK_USER,
            password=MIKROTIK_PASSWORD,
            port=MIKROTIK_PORT,
        )
        params = {"name": username, "password": password, "profile": profile}
        api.path("ip", "hotspot", "user").add(**params)
        api.close()
        return True
    except Exception as e:
        logger.error("MikroTik API error: %s", str(e))
        return False


PLAN_PROFILES = {
    "100m": "100M",
    "300m": "300M",
    "500m": "500M",
}

PLANS = [
    {
        "id": "100m",
        "name": "Plan Hogar",
        "speed": "100 Mbps",
        "price": "$50.000/mes",
        "features": [
            "Navegación rápida",
            "Streaming HD",
            "Gaming casual",
            "Múltiples dispositivos",
        ],
    },
    {
        "id": "300m",
        "name": "Plan Premium",
        "speed": "300 Mbps",
        "price": "$60.000/mes",
        "features": [
            "Ultra velocidad",
            "Streaming 4K",
            "Gaming competitivo",
            "Home office",
        ],
    },
    {
        "id": "500m",
        "name": "Plan Empresarial",
        "speed": "500 Mbps",
        "price": "$70.000/mes",
        "features": [
            "Máxima velocidad",
            "Prioridad de red",
            "Soporte 24/7",
            "Sin límites",
        ],
    },
]


@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "phone": user_data.phone,
        "cedula": user_data.cedula,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    await db.users.insert_one(user_doc)

    access_token = create_access_token({"sub": user_id})

    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user_id,
            email=user_data.email,
            name=user_data.name,
            phone=user_data.phone,
            cedula=user_data.cedula,
            created_at=user_doc["created_at"],
        ),
    )


@api_router.post("/auth/login", response_model=TokenResponse)
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user or not verify_password(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token({"sub": user["id"]})

    return TokenResponse(
        access_token=access_token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            phone=user.get("phone"),
            cedula=user.get("cedula"),
            created_at=user["created_at"],
        ),
    )


@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user["name"],
        phone=current_user.get("phone"),
        cedula=current_user.get("cedula"),
        created_at=current_user["created_at"],
    )


@api_router.get("/plans", response_model=List[PlanInfo])
async def get_plans():
    return [PlanInfo(**plan) for plan in PLANS]


@api_router.get("/plans/{plan_id}", response_model=PlanInfo)
async def get_plan(plan_id: str):
    plan = next((p for p in PLANS if p["id"] == plan_id), None)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return PlanInfo(**plan)


@api_router.post("/chat", response_model=ChatResponse)
async def chat_with_bot(
    chat_input: ChatMessage, current_user: dict = Depends(get_current_user)
):
    user_id = current_user["id"]

    plan_info = ""
    if chat_input.plan_id:
        plan = next((p for p in PLANS if p["id"] == chat_input.plan_id), None)
        if plan:
            plan_info = (
                f"El cliente está interesado en el {plan['name']} "
                f"({plan['speed']}) por {plan['price']}."
            )

    system_message = f"""Eres un asistente de WIFI5GS, una empresa de internet de alta velocidad.
Tu trabajo es ayudar a los clientes a activar sus planes de internet.

{plan_info}

Información del cliente:
- Nombre: {current_user['name']}
- Email: {current_user['email']}
- Teléfono: {current_user.get('phone', 'No proporcionado')}
- Cédula: {current_user.get('cedula', 'No proporcionado')}

Si el cliente ya tiene su información completa (nombre, teléfono y cédula), puedes generar el código de activación.
Si falta información, solicítala amablemente.

Cuando generes un código de activación, responde con el formato:
"¡Tu código de activación es: [CODIGO_AQUI]! Guárdalo bien."

Sé amable, profesional y conciso. Responde en español."""

    try:
        if not openai_client:
            response = (
                "Estoy listo para ayudarte con tu activación. Para respuestas del "
                "asistente con IA, configura OPENAI_API_KEY en el backend."
            )
        else:
            completion = await openai_client.chat.completions.create(
                model=OPENAI_CHAT_MODEL,
                messages=[
                    {"role": "system", "content": system_message},
                    {"role": "user", "content": chat_input.message},
                ],
                max_tokens=220,
            )
            msg = completion.choices[0].message.content
            response = (msg or "").strip() or (
                "No pude generar una respuesta en este momento."
            )

        activation_code = None
        has_info = current_user.get("phone") and current_user.get("cedula")

        if has_info and chat_input.plan_id and (
            "activar" in chat_input.message.lower()
            or "confirmar" in chat_input.message.lower()
            or "código" in chat_input.message.lower()
        ):
            activation_code = generate_activation_code()
            plan = next(
                (p for p in PLANS if p["id"] == chat_input.plan_id), None
            )
            profile_name = PLAN_PROFILES.get(chat_input.plan_id, "default")
            mikrotik_synced = await create_mikrotik_user(
                activation_code, activation_code, profile_name
            )
            code_doc = {
                "id": str(uuid.uuid4()),
                "code": activation_code,
                "user_id": user_id,
                "plan_id": chat_input.plan_id,
                "plan_name": plan["name"] if plan else "Unknown",
                "status": "active",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "mikrotik_synced": mikrotik_synced,
            }
            await db.activation_codes.insert_one(code_doc)
            response = (
                f"¡Excelente! Tu código de activación es: **{activation_code}**\n\n"
                f"Plan: {plan['name']} ({plan['speed']})\n"
                f"Precio: {plan['price']}\n\n"
                f"{'✅ Tu código ha sido sincronizado con el sistema MikroTik.' if mikrotik_synced else '⚠️ El código fue generado pero no pudo sincronizarse con MikroTik. Un técnico lo activará manualmente.'}\n\n"
                "Guarda este código, lo necesitarás para conectarte."
            )

        requires_info = not has_info
        info_fields = []
        if not current_user.get("phone"):
            info_fields.append("phone")
        if not current_user.get("cedula"):
            info_fields.append("cedula")

        return ChatResponse(
            response=response,
            activation_code=activation_code,
            requires_info=requires_info,
            info_fields=info_fields if requires_info else None,
        )

    except Exception as e:
        logger.error("Chat error: %s", str(e))
        raise HTTPException(
            status_code=500, detail=f"Error en el chat: {str(e)}"
        )


@api_router.post("/chat/update-info")
async def update_user_info(
    info: UserInfoSubmit, current_user: dict = Depends(get_current_user)
):
    user_id = current_user["id"]

    await db.users.update_one(
        {"id": user_id},
        {"$set": {"name": info.name, "phone": info.phone, "cedula": info.cedula}},
    )

    activation_code = generate_activation_code()
    plan = next((p for p in PLANS if p["id"] == info.plan_id), None)
    profile_name = PLAN_PROFILES.get(info.plan_id, "default")
    mikrotik_synced = await create_mikrotik_user(
        activation_code, activation_code, profile_name
    )

    code_doc = {
        "id": str(uuid.uuid4()),
        "code": activation_code,
        "user_id": user_id,
        "plan_id": info.plan_id,
        "plan_name": plan["name"] if plan else "Unknown",
        "status": "active",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "mikrotik_synced": mikrotik_synced,
    }
    await db.activation_codes.insert_one(code_doc)

    return {
        "success": True,
        "activation_code": activation_code,
        "plan": plan,
        "mikrotik_synced": mikrotik_synced,
    }


@api_router.get("/activation-codes", response_model=List[ActivationCodeResponse])
async def get_user_activation_codes(
    current_user: dict = Depends(get_current_user),
):
    codes = (
        await db.activation_codes.find({"user_id": current_user["id"]}, {"_id": 0})
        .sort("created_at", -1)
        .to_list(100)
    )
    return [ActivationCodeResponse(**code) for code in codes]


@api_router.get("/")
async def root():
    return {"message": "WIFI5GS Hotspot API", "version": "1.0.0"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
