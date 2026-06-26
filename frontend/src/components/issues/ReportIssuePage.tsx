import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaTag,
  FaCalendarAlt,
  FaEdit,
  FaPaperclip,
  FaPhone,
  FaEnvelope,
  FaCloudUploadAlt,
  FaPaperPlane,
  FaArrowLeft,
  FaClock,
  FaHeadset,
  FaCheckCircle,
} from "react-icons/fa";
import ApiService from "../../services/ApiService";
import type { Reservation } from "../../services/Types";

const CATEGORIES = [
  "Uszkodzenie pojazdu",
  "Problem z płatnością",
  "Opóźnienie odbioru",
  "Nieprawidłowe dane rezerwacji",
  "Problem z kluczykami",
  "Inne",
];

function formatReservationLabel(r: Reservation): string {
  const start = new Date(r.startTimestamp).toLocaleDateString("pl-PL");
  const end = new Date(r.endTimestamp).toLocaleDateString("pl-PL");
  return `${r.car.make} ${r.car.model} • ${start} – ${end}`;
}

function ReportIssuePage(): React.JSX.Element {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [form, setForm] = useState({
    category: "",
    reservationId: "",
    description: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    ApiService.getAllReservations()
      .then(setReservations)
      .catch(() => {});
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.category) e.category = "Wybierz kategorię problemu.";
    if (form.description.trim().length < 20)
      e.description = "Opis musi mieć co najmniej 20 znaków.";
    return e;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = [...files, ...Array.from(incoming)].slice(0, 5);
    setFiles(next);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      await ApiService.createTicket({
        category: form.category,
        description: form.description,
        reservationId: form.reservationId || null,
      });
      setSubmitted(true);
    } catch {
      setErrors((prev) => ({
        ...prev,
        submit: "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.",
      }));
    } finally {
      setLoading(false);
    }
  };

  // ---------- SUCCESS STATE ----------
  if (submitted) {
    return (
      <div className="bg-light min-vh-100 d-flex align-items-center justify-content-center py-5">
        <div className="text-center" style={{ maxWidth: 480 }}>
          <div className="d-flex justify-content-center mb-3">
            <div
              className="rounded-circle bg-success d-flex align-items-center justify-content-center"
              style={{ width: 72, height: 72 }}
            >
              <FaCheckCircle className="text-white" size={36} />
            </div>
          </div>
          <h3 className="fw-bold mb-2">Zgłoszenie wysłane!</h3>
          <p className="text-muted mb-4">
            Twoje zgłoszenie zostało przyjęte. Skontaktujemy się z Tobą
            najszybciej jak to możliwe.
          </p>
          <button
            className="btn fw-semibold text-white px-5 py-2"
            style={{ backgroundColor: "#ff6b35" }}
            onClick={() => navigate("/home")}
          >
            Wróć do strony głównej
          </button>
        </div>
      </div>
    );
  }

  // ---------- FORM ----------
  return (
    <div className="bg-light min-vh-100 py-5">
      <div className="container" style={{ maxWidth: 760 }}>

        {/* Title */}
        <div className="text-center mb-4">
          <h2 className="fw-bold mb-1">Zgłoś problem</h2>
          <p className="text-muted">
            Opisz swój problem, a nasz zespół pomoże Ci jak najszybciej
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">

            {/* Kategoria */}
            <div className="mb-4">
              <label className="form-label fw-semibold d-flex align-items-center gap-2">
                <FaTag style={{ color: "#ff6b35" }} size={14} />
                Kategoria problemu <span className="text-danger">*</span>
              </label>
              <select
                name="category"
                className={`form-select ${errors.category ? "is-invalid" : ""}`}
                value={form.category}
                onChange={handleChange}
              >
                <option value="">Wybierz kategorię problemu</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {errors.category && (
                <div className="invalid-feedback">{errors.category}</div>
              )}
            </div>

            {/* Powiązana rezerwacja */}
            <div className="mb-4">
              <label className="form-label fw-semibold d-flex align-items-center gap-2">
                <FaCalendarAlt style={{ color: "#ff6b35" }} size={14} />
                Powiązana rezerwacja
              </label>
              <select
                name="reservationId"
                className="form-select"
                value={form.reservationId}
                onChange={handleChange}
              >
                <option value="">Wybierz rezerwację (opcjonalne)</option>
                {reservations.map((r) => (
                  <option key={r.id} value={r.id}>
                    {formatReservationLabel(r)}
                  </option>
                ))}
              </select>
            </div>

            {/* Opis */}
            <div className="mb-4">
              <label className="form-label fw-semibold d-flex align-items-center gap-2">
                <FaEdit style={{ color: "#ff6b35" }} size={14} />
                Opis problemu <span className="text-danger">*</span>
              </label>
              <textarea
                name="description"
                className={`form-control ${errors.description ? "is-invalid" : ""}`}
                rows={5}
                placeholder="Opisz szczegółowo swój problem..."
                value={form.description}
                onChange={handleChange}
              />
              {errors.description ? (
                <div className="invalid-feedback">{errors.description}</div>
              ) : (
                <div className="form-text">Minimum 20 znaków</div>
              )}
            </div>

            {/* Załączniki */}
            <div className="mb-4">
              <label className="form-label fw-semibold d-flex align-items-center gap-2">
                <FaPaperclip style={{ color: "#ff6b35" }} size={14} />
                Załączniki (zdjęcia)
              </label>
              <div
                className="rounded-3 text-center py-4 px-3"
                style={{
                  border: `2px dashed ${dragOver ? "#ff6b35" : "#dee2e6"}`,
                  backgroundColor: dragOver ? "#fff8f5" : "#fafafa",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <FaCloudUploadAlt size={32} className="text-muted mb-2" />
                <p className="mb-2 text-muted small">
                  Przeciągnij i upuść pliki tutaj lub
                </p>
                <button
                  type="button"
                  className="btn btn-sm fw-semibold text-white px-4"
                  style={{ backgroundColor: "#ff6b35" }}
                  onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                >
                  Wybierz pliki
                </button>
                <p className="mt-2 mb-0 text-muted" style={{ fontSize: "0.75rem" }}>
                  Maksymalnie 5 plików, każdy do 10MB
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                className="d-none"
                onChange={(e) => handleFiles(e.target.files)}
              />
              {files.length > 0 && (
                <ul className="list-unstyled mt-2 mb-0">
                  {files.map((f, i) => (
                    <li key={i} className="d-flex align-items-center gap-2 small text-muted">
                      <FaPaperclip size={11} />
                      {f.name}
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-danger ms-auto"
                        onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
                      >
                        usuń
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

          </div>

          {errors.submit && (
            <div className="alert alert-danger" role="alert">
              {errors.submit}
            </div>
          )}

          {/* Buttons */}
          <div className="d-flex gap-3 mb-5">
            <button
              type="button"
              className="btn btn-outline-secondary flex-fill fw-semibold py-2"
              onClick={() => navigate(-1)}
            >
              <FaArrowLeft className="me-2" size={13} />
              Anuluj
            </button>
            <button
              type="submit"
              className="btn flex-fill fw-semibold py-2 text-white"
              style={{ backgroundColor: "#ff6b35" }}
              disabled={loading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" />
              ) : (
                <FaPaperPlane className="me-2" size={13} />
              )}
              Wyślij zgłoszenie
            </button>
          </div>
        </form>

        {/* Info cards */}
        <div className="row g-4">
          <div className="col-md-6">
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-3">
                <FaClock style={{ color: "#ff6b35" }} />
                <span className="fw-bold">Czas odpowiedzi</span>
              </div>
              {[
                { label: "Problemy pilne", time: "Do 2 godzin", urgent: true },
                { label: "Standardowe", time: "Do 24 godzin", urgent: true },
                { label: "Inne zapytania", time: "Do 48 godzin", urgent: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="d-flex justify-content-between align-items-center py-2 border-bottom"
                >
                  <span className="text-muted small">{row.label}</span>
                  <span
                    className="fw-semibold small"
                    style={{ color: row.urgent ? "#ff6b35" : "#212529" }}
                  >
                    {row.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="col-md-6">
            <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
              <div className="d-flex align-items-center gap-2 mb-3">
                <FaHeadset style={{ color: "#ff6b35" }} />
                <span className="fw-bold">Inne sposoby kontaktu</span>
              </div>
              <div className="rounded-3 p-3 mb-2 bg-success-subtle d-flex align-items-center gap-3">
                <FaPhone className="text-success" />
                <div>
                  <div className="fw-semibold small">Hotline 24/7</div>
                  <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    +48 123 456 789
                  </div>
                </div>
              </div>
              <div className="rounded-3 p-3 bg-primary-subtle d-flex align-items-center gap-3">
                <FaEnvelope className="text-primary" />
                <div>
                  <div className="fw-semibold small">E-mail</div>
                  <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    pomoc@carrental.pl
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportIssuePage;
