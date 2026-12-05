import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";

function getAdmin() {
  if (!getApps().length) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    initializeApp({ credential: cert(serviceAccount) });
  }
  return { db: getFirestore(), messaging: getMessaging() };
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export async function POST(request) {
  try {
    const { empName, title, body } = await request.json();
    if (!empName) {
      return Response.json({ error: "empName required" }, { status: 400, headers: corsHeaders });
    }

    const { db, messaging } = getAdmin();
    const doc = await db.collection("employees").doc(empName).get();
    if (!doc.exists) {
      return Response.json({ sent: 0, reason: "employee not found" }, { headers: corsHeaders });
    }

    const data = doc.data();
    const tokens = [data.fcmToken, data.webFcmToken].filter(Boolean);
    if (!tokens.length) {
      return Response.json({ sent: 0, reason: "no tokens" }, { headers: corsHeaders });
    }

    const res = await messaging.sendEachForMulticast({
      tokens,
      notification: {
        title: title || "مهمة جديدة — الأنيق",
        body: body || "تم إسناد مهمة جديدة لك"
      },
      data: {
        title: title || "مهمة جديدة — الأنيق",
        body: body || "تم إسناد مهمة جديدة لك"
      },
      android: {
        priority: "high",
        notification: { sound: "default" }
      },
      apns: {
        payload: {
          aps: { sound: "default" }
        }
      },
      webpush: {
        headers: { Urgency: "high" }
      }
    });

    return Response.json({ sent: res.successCount, failed: res.failureCount }, { headers: corsHeaders });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500, headers: corsHeaders });
  }
}
