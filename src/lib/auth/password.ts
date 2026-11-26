import bcrypt from "bcryptjs";

const COST = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST);
}

/** يرجع false (بدل ما يطيح) لو الهاش غير صالح، مثل حسابات بدون كلمة مرور */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}

// هاش حقيقي نقارن معه لما الإيميل مو موجود، عشان وقت الرد يكون متقارب ولا يكشف وجود الحساب.
// ينحسب مرة وحدة أول ما نحتاجه.
let dummy: Promise<string> | null = null;
export function dummyHash(): Promise<string> {
  dummy ??= bcrypt.hash("gamer-news-dummy-password", COST);
  return dummy;
}
