import { useEffect, useState } from "react";
import "./Admin.css";

type Package = {
  id: number;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  price: number | null;
  show_price: boolean;
  is_active: boolean;
};

function Admin() {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Package | null>(null);
  const [saving, setSaving] = useState(false);
const [showAddForm, setShowAddForm] = useState(false);

const [newPackage, setNewPackage] = useState({
  name_ar: "",
  name_en: "",
  description_ar: "",
  description_en: "",
  price: null as number | null,
  show_price: false,
  is_active: true,
});
  useEffect(() => {
    fetch("http://localhost:5000/api/packages")
      .then((response) => response.json())
      .then((result) => {
        if (result.status === "success") {
          setPackages(result.data);
        }
      })
      .catch((error) => console.error("Packages error:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleEdit = (pkg: Package) => {
    setEditingId(pkg.id);
    setFormData({ ...pkg });
  };
const handleDelete = async (id: number) => {
  const confirmed = window.confirm("هل أنتِ متأكدة من حذف هذه الباقة؟");

  if (!confirmed) return;

  try {
    const response = await fetch(
      `http://localhost:5000/api/packages/${id}`,
      {
        method: "DELETE",
      }
    );

    const result = await response.json();

    if (result.status === "success") {
      setPackages((previous) =>
        previous.filter((pkg) => pkg.id !== id)
      );

      alert("تم حذف الباقة بنجاح");
    } else {
      alert("تعذر حذف الباقة");
    }
  } catch (error) {
    console.error("Delete package error:", error);
    alert("حدث خطأ أثناء حذف الباقة");
  }
};
  const handleSave = async () => {

    if (!formData) return;

    setSaving(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/packages/${formData.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (result.status === "success") {
        setPackages((previous) =>
          previous.map((pkg) =>
            pkg.id === formData.id ? result.data : pkg
          )
        );

        setEditingId(null);
        setFormData(null);
        alert("تم تحديث الباقة بنجاح");
      } else {
        alert("تعذر تحديث الباقة");
      }
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء الاتصال بالخادم");
    } finally {
      setSaving(false);
    }
  };
const handleAddPackage = async () => {
  try {
    const response = await fetch(
      "http://localhost:5000/api/packages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newPackage),
      }
    );

    const result = await response.json();

    if (result.status === "success") {
      setPackages((previous) => [...previous, result.data]);

      setNewPackage({
        name_ar: "",
        name_en: "",
        description_ar: "",
        description_en: "",
        price: null,
        show_price: false,
        is_active: true,
      });

      setShowAddForm(false);
      alert("تمت إضافة الباقة بنجاح");
    } else {
      alert("تعذرت إضافة الباقة");
    }
  } catch (error) {
    console.error("Add package error:", error);
    alert("حدث خطأ أثناء إضافة الباقة");
  }
};
  return (
    <main className="admin-page" dir="rtl">
      <header className="admin-header">
        <h1>NASAQ</h1>
        <span>لوحة التحكم</span>
        <button
  type="button"
  onClick={async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      window.location.href = "/login";
    }
  }}
>
  تسجيل الخروج
</button>
      </header>

      <section className="admin-content">
        <h2>مرحبًا بك في لوحة التحكم</h2>
        <p>إدارة محتوى وكالة نسق من مكان واحد.</p>

        <div className="admin-stats">
          <div className="admin-card">
            <h3>الباقات</h3>
            <strong>{packages.length}</strong>
          </div>

          <div className="admin-card">
            <h3>الباقات النشطة</h3>
            <strong>
              {packages.filter((pkg) => pkg.is_active).length}
            </strong>
          </div>
        </div>

        <h2>إدارة الباقات</h2>
<button onClick={() => setShowAddForm(true)}>
  + إضافة باقة جديدة
</button>
{showAddForm && (
  <div className="admin-package">
    <h3>إضافة باقة جديدة</h3>

    <input
      placeholder="اسم الباقة بالعربي"
      value={newPackage.name_ar}
      onChange={(e) =>
        setNewPackage({ ...newPackage, name_ar: e.target.value })
      }
    />

    <input
      placeholder="اسم الباقة بالإنجليزي"
      value={newPackage.name_en}
      onChange={(e) =>
        setNewPackage({ ...newPackage, name_en: e.target.value })
      }
    />

    <textarea
      placeholder="وصف الباقة بالعربي"
      value={newPackage.description_ar}
      onChange={(e) =>
        setNewPackage({ ...newPackage, description_ar: e.target.value })
      }
    />

    <textarea
      placeholder="وصف الباقة بالإنجليزي"
      value={newPackage.description_en}
      onChange={(e) =>
        setNewPackage({ ...newPackage, description_en: e.target.value })
      }
    />

    <input
      type="number"
      placeholder="السعر"
      value={newPackage.price ?? ""}
      onChange={(e) =>
        setNewPackage({
          ...newPackage,
          price: e.target.value === "" ? null : Number(e.target.value),
        })
      }
    />

    <label>
      <input
        type="checkbox"
        checked={newPackage.show_price}
        onChange={(e) =>
          setNewPackage({ ...newPackage, show_price: e.target.checked })
        }
      />
      إظهار السعر
    </label>

    <button onClick={handleAddPackage}>حفظ الباقة الجديدة</button>

    <button onClick={() => setShowAddForm(false)}>إلغاء</button>
  </div>
)}
        {loading ? (
          <p>جاري تحميل الباقات...</p>
        ) : (
          <div className="admin-packages">
            {packages.map((pkg) => (
              <div className="admin-package" key={pkg.id}>
                {editingId === pkg.id && formData ? (
                  <>
                    <h3>تعديل الباقة</h3>

                    <label>اسم الباقة بالعربي</label>
                    <input
                      value={formData.name_ar}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name_ar: e.target.value,
                        })
                      }
                    />

                    <label>اسم الباقة بالإنجليزي</label>
                    <input
                      value={formData.name_en}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          name_en: e.target.value,
                        })
                      }
                    />

                    <label>الوصف بالعربي</label>
                    <textarea
                      value={formData.description_ar}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description_ar: e.target.value,
                        })
                      }
                    />

                    <label>الوصف بالإنجليزي</label>
                    <textarea
                      value={formData.description_en || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description_en: e.target.value,
                        })
                      }
                    />

                    <label>السعر</label>
                    <input
                      type="number"
                      value={formData.price ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          price:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />

                    <label>
                      <input
                        type="checkbox"
                        checked={formData.show_price}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            show_price: e.target.checked,
                          })
                        }
                      />
                      إظهار السعر في الموقع
                    </label>

                    <div>
                      <button onClick={handleSave} disabled={saving}>
                        {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
                      </button>

                      <button
                        onClick={() => {
                          setEditingId(null);
                          setFormData(null);
                        }}
                      >
                        إلغاء
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3>{pkg.name_ar}</h3>
                    <p>{pkg.description_ar}</p>

                    <span>
                      {pkg.is_active ? "نشطة" : "غير نشطة"}
                    </span>

                    <br />

                    <button onClick={() => handleEdit(pkg)}>
                      تعديل الباقة
                    </button>
                  <button
  onClick={() => {
    if (window.confirm("هل أنتِ متأكدة من حذف الباقة؟")) {
      handleDelete(pkg.id);
    }
  }}
>
  حذف الباقة
</button>
                  </>
            
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Admin;