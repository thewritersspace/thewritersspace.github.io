const SUPABASE_URL = "https://hijxkfdrytvilqhdddcs.supabase.co";
const SUPABASE_KEY = "sb_publishable_QgkEbztZWaZpNlw6lWZKjw_jOCyiI8y";

// A single interface for the community features. The database controls
// which features are available; a missing or failed status call stays closed.
window.WSCommunity = (() => {
    let availability;
    const closed = Object.freeze({
        writing: false, feedback: false, appreciations: false,
        reports: false, contact: false
    });

    async function rpc(name, args = {}) {
        const response = await fetch(
            SUPABASE_URL + "/rest/v1/rpc/" + encodeURIComponent(name),
            {
                method: "POST",
                ...(typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
                    ? { signal: AbortSignal.timeout(12000) } : {}),
                headers: {
                    apikey: SUPABASE_KEY,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(args)
            }
        );
        if (!response.ok) throw new Error("Request failed (" + response.status + ")");
        return response.json();
    }

    function status() {
        if (!availability) {
            availability = rpc("community_status").then(data => {
                if (!data || typeof data !== "object" || Array.isArray(data)) return closed;
                return Object.freeze(Object.fromEntries(
                    Object.keys(closed).map(key => [key, data[key] === true])
                ));
            }).catch(() => closed);
        }
        return availability;
    }

    function token() {
        const key = "writersSpaceVisitorToken_v1";
        const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        let value = localStorage.getItem(key);
        if (!value || !uuid.test(value)) {
            value = crypto.randomUUID();
            localStorage.setItem(key, value);
        }
        return value;
    }

    async function send(feature, name, args) {
        if (!(await status())[feature]) {
            throw new Error("This community feature is not available yet.");
        }
        return rpc(name, args);
    }

    function confirmed(result) {
        if (!result || result.ok !== true) {
            throw new Error("The server did not confirm the request.");
        }
        return result;
    }

    return Object.freeze({ rpc, status, token, send, confirmed });
})();