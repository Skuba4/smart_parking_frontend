export async function recognizePhoto(photo) {
  const form = new FormData();
  form.set("photo", photo);

  let response;
  try {
    response = await fetch("/auto/", {
      method: "POST",
      body: form,
      credentials: "omit",
    });
  } catch {
    throw new Error("Сервер недоступен. Попробуйте ещё раз.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 413) {
      throw new Error("Файл слишком большой. Выберите фото меньшего размера.");
    }
    const photoError = Array.isArray(data?.photo) ? data.photo[0] : data?.photo;
    const error = photoError ?? data?.detail;
    throw new Error(
      typeof error === "string" ? error : "Не удалось распознать номера. Попробуйте ещё раз.",
    );
  }

  if (!Array.isArray(data?.numbers) || !data.numbers.every((item) => typeof item === "string")) {
    throw new Error("Сервер вернул неожиданный ответ.");
  }

  return data.numbers.map((number) => number.trim()).filter(Boolean);
}
