export async function unlockArchiveRequest(archiveId, code) {

    const response = await fetch("/api/unlockArchive", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            archiveId,
            code
        })
    });

    if (response.status === 403) {
        throw new Error("INVALID ARCHIVE CODE");
    }

    if (!response.ok) {
        throw new Error("UNABLE TO RETRIEVE ARCHIVE");
    }

    const data = await response.json();

    if (
        !data.success ||
        data.archiveId !== archiveId ||
        !Array.isArray(data.paragraphs)
    ) {
        throw new Error("INVALID ARCHIVE RESPONSE");
    }

    return data.paragraphs;
}