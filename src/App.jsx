import { useState } from "react";
import { recognizePhoto } from "./recognition.js";

export default function App() {
  const [photo, setPhoto] = useState(null);
  const [request, setRequest] = useState({ status: "idle" });
  const isPending = request.status === "pending";

  function selectPhoto(event) {
    setPhoto(event.target.files[0] ?? null);
    setRequest({ status: "idle" });
  }

  async function submitPhoto(event) {
    event.preventDefault();
    if (!photo || isPending) return;

    setRequest({ status: "pending" });

    try {
      const numbers = await recognizePhoto(photo);
      setRequest({ status: "success", numbers });
    } catch (error) {
      setRequest({ status: "error", message: error.message });
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <h1>Отправь мне фото машины, я определю номер</h1>
      </header>

      <section className="panel" aria-label="Загрузка и результат">
        <form className="upload-form" onSubmit={submitPhoto} aria-busy={isPending}>
          <div className="upload">
            <input
              id="photo"
              name="photo"
              aria-label="Выберите фото"
              type="file"
              accept="image/*"
              required
              disabled={isPending}
              onChange={selectPhoto}
            />
          </div>

          <button type="submit" disabled={!photo || isPending}>
            {isPending ? "Распознаём…" : "Отправить"}
          </button>
        </form>

        {request.status === "error" && (
          <p className="feedback error" role="alert">{request.message}</p>
        )}

        <div className="result" aria-live="polite">
          {request.status === "success" && (
            <>
              <h2>Результат</h2>
              {request.numbers.length === 0 ? (
                <p className="feedback">На этом фото номера не найдены.</p>
              ) : (
                <ul className="plates" aria-label="Распознанные номера">
                  {request.numbers.map((number, index) => (
                    <li key={index}><code>{number}</code></li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
