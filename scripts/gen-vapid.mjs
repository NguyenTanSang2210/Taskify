// P5-C1: tạo cặp khóa VAPID cho thông báo đẩy (chạy một lần, chỉ dùng thư viện có sẵn của Node).
//   node scripts/gen-vapid.mjs  →  dán hai dòng in ra vào .env rồi khởi động lại backend.
// Đổi khóa thì mọi thiết bị đã bật thông báo phải bật lại, nên giữ nguyên khóa sau khi đã dùng.
import { generateKeyPairSync } from "node:crypto";

const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const pub = publicKey.export({ format: "jwk" });
const priv = privateKey.export({ format: "jwk" });
const raw = Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, "base64url"), Buffer.from(pub.y, "base64url")]);

console.log(`PUSH_VAPID_PUBLIC_KEY=${raw.toString("base64url")}`);
console.log(`PUSH_VAPID_PRIVATE_KEY=${priv.d}`);
