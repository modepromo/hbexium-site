import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Le nom est obligatoire."),
  organizationName: z.string().trim().optional(),
  email: z.string().email("Email invalide."),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$/,
      "Le mot de passe doit contenir une majuscule, une minuscule et un chiffre."
    ),
});

const registerRateLimit = new Map<
  string,
  { count: number; firstAttemptAt: number }
>();
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 5;

function getRequesterIp(request: Request) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function isRateLimited(ip: string) {
  const record = registerRateLimit.get(ip);

  if (!record) {
    registerRateLimit.set(ip, {
      count: 1,
      firstAttemptAt: Date.now(),
    });
    return false;
  }

  const elapsed = Date.now() - record.firstAttemptAt;

  if (elapsed > RATE_LIMIT_WINDOW_MS) {
    registerRateLimit.set(ip, {
      count: 1,
      firstAttemptAt: Date.now(),
    });
    return false;
  }

  record.count += 1;
  registerRateLimit.set(ip, record);

  return record.count > RATE_LIMIT_MAX_ATTEMPTS;
}

export async function POST(request: Request) {
  const ip = getRequesterIp(request);

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Trop de tentatives de création de compte depuis cette adresse. Réessayez dans quelques minutes.",
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error.issues.map((item) => item.message).join(" "),
        },
        { status: 422 }
      );
    }

    const data = result.data;
    const email = data.email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          error: "Un compte existe déjà avec cet email.",
        },
        {
          status: 409,
        }
      );
    }

    const passwordHash = await hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email,
        passwordHash,
        role: "CLIENT",
        client: {
          create: {
            organizationName: data.organizationName || null,
            billingEmail: email,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: user,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("REGISTER_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        error:
          "Impossible de créer le compte. Vérifiez les informations saisies.",
      },
      { status: 500 }
    );
  }
}