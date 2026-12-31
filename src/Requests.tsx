import { useEffect, useState } from "react";

type Request = {
  id: number;
  customer_name: string;
  email: string;
  phone: string;
  service_name: string | null;
  project_details: string;
  status: string;
  created_at: string;
};

function Requests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/requests", {
  credentials: "include",
})
      .then((response) => response.json())
      .then((result) => {
        if (result.status === "success") {
          setRequests(result.data);
        }
      })
      .catch((error) => console.error("Requests error:", error))
      .finally(() => setLoading(false));
  }, []);
const updateStatus = async (id: number, status: string) => {
  try {
    const response = await fetch(
      `http://localhost:5000/api/requests/${id}/status`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    const result = await response.json();

    if (result.status === "success") {
      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? { ...request, status } : request
        )
      );
    }
  } catch (error) {
    console.error("Update status error:", error);
  }
};
const deleteRequest = async (id: number) => {
  const confirmed = window.confirm("هل أنتِ متأكدة من حذف هذا الطلب؟");

  if (!confirmed) return;

  try {
    const response = await fetch(
      `http://localhost:5000/api/requests/${id}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    const result = await response.json();

    if (result.status === "success") {
      setRequests((previous) =>
        previous.filter((request) => request.id !== id)
      );
      alert("تم حذف الطلب بنجاح");
    }
  } catch (error) {
    console.error("Delete request error:", error);
  }
};
  return (
    <main dir="rtl" style={{ padding: "40px" }}>
      <h1>طلبات العملاء</h1>
      <p>إدارة ومتابعة طلبات عملاء وكالة نسق.</p>

      {loading ? (
        <p>جاري تحميل الطلبات...</p>
      ) : requests.length === 0 ? (
        <p>لا توجد طلبات عملاء حتى الآن.</p>
      ) : (
        requests.map((request) => (
          <div
            key={request.id}
            style={{
              background: "#F5F2EB",
              color: "#20201E",
              padding: "20px",
              marginBottom: "15px",
              borderRadius: "10px",
            }}
          >
            <h3>{request.customer_name}</h3>
            <p>البريد: {request.email}</p>
            <p>الجوال: {request.phone}</p>
            <p>الخدمة: {request.service_name || "غير محددة"}</p>
            <p>تفاصيل المشروع: {request.project_details}</p>
           <p>الحالة: {request.status}</p>

<select
  value={request.status}
  onChange={(e) => updateStatus(request.id, e.target.value)}
>
  <option value="جديد">جديد</option>
  <option value="قيد التنفيذ">قيد التنفيذ</option>
  <option value="مكتمل">مكتمل</option>
</select>
<button
  onClick={() => {
    if (window.confirm("هل أنتِ متأكدة من حذف الطلب؟")) {
      deleteRequest(request.id);
    }
  }}
  style={{
    background: "#8A7762",
    color: "white",
    padding: "10px 18px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "12px",
  }}
>
  حذف الطلب
</button>
          </div>
        ))
      )}
    </main>
  );
}

export default Requests;