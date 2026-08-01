export async function processId({ apiUrl, token, id, content, timeoutMs }) {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(
      `https://discord.com/api/v9/channels/${id}/messages`,
      {
        headers: {
          authorization: `${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          content: content,
          nonce: Math.floor(new Date().getTime()).toString(),
          tts: false,
          flags: 0,
        }),
        method: "POST",
      },
    );

    const responseText = await response.text();

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${responseText || "ไม่มีรายละเอียด"}`,
      );
    }

    return {
      success: true,
      status: response.status,
      data: responseText,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`API Timeout หลังจาก ${timeoutMs} ms`);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
