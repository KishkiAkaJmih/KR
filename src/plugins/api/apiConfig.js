export const API_BASE_URL = `http://localhost:3000/api`;

export async function fetchData(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: { "Content-Type": "application/json" },
            ...options,
        });

        const responseText = await response.text();
        
        if (!response.ok) {
            let errorMsg = response.statusText;
            
            if (responseText) {
                try {
                    const errorJson = JSON.parse(responseText);
                    errorMsg = errorJson.message || JSON.stringify(errorJson);
                } catch (e) {
                    errorMsg = responseText; 
                }
            }
            throw new Error(`Ошибка сервера ${response.status}: ${errorMsg}`);
        }

        if (!responseText) {
            return {};
        }

        return JSON.parse(responseText);

    } catch (error) {
        console.error("fetchData Error:", error.message);
        throw error;
    }
}