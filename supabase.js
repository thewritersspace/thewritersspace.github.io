
const SUPABASE_URL = "https://hijxkfdrytvilqhdddcs.supabase.co";

const SUPABASE_KEY = "sb_publishable_QgkEbztZWaZpNlw6lWZKjw_jOCyiI8y";

async function testConnection() {
    try {
        const response = await fetch(
            SUPABASE_URL + "/rest/v1/posts?select=id&limit=1",
            {
                headers: {
                    "apikey": SUPABASE_KEY
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Connection failed:", data);
            return;
        }

        console.log("Supabase connected successfully!", data);

    } catch (error) {
        console.error("Connection failed:", error);
    }
}

testConnection();
