import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  setAdminSession,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  let username = "";
  let password = "";

  try {
    const body = await request.json();
    username = body.username ?? "";
    password = body.password ?? "";
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!verifyAdminCredentials(username, password)) {
    return NextResponse.json(
      { error: "Usuário ou senha incorretos" },
      { status: 401 },
    );
  }

  await setAdminSession();
  return NextResponse.json({ success: true });
}
