import { apiClient } from "@/app/[lang]/dashboard/reports/components/apis/apiClient";

const EMAIL_REPORTS_ENDPOINT = "/email-reports/send-report";

export async function createEmailReportSchedule(payload) {
    const res = await apiClient.post(EMAIL_REPORTS_ENDPOINT, payload);
    return res.data;
}

export async function updateEmailReportSchedule(id, payload) {
    const res = await apiClient.put(`${EMAIL_REPORTS_ENDPOINT}/${id}`, payload);
    return res.data;
}

export async function deleteEmailReportSchedule(id) {
    const res = await apiClient.delete(`${EMAIL_REPORTS_ENDPOINT}/${id}`);
    return res.data;
}

export async function fetchEmailReportSchedules(params = {}) {
    const res = await apiClient.get(EMAIL_REPORTS_ENDPOINT, { params });
    return res.data;
}

export async function sendEmailReportSchedulesOneByOne(payloads) {
    const results = [];

    for (const payload of payloads) {
        const data = await createEmailReportSchedule(payload);

        results.push({
            success: true,
            payload,
            data,
        });
    }

    return results;
}
// export async function sendEmailReportSchedulesOneByOne(payloads) {
//     const results = [];

//     for (const payload of payloads) {
//         try {
//             console.log("SENDING REQUEST:", payload);

//             const data = await createEmailReportSchedule(payload);

//             results.push({
//                 success: true,
//                 payload,
//                 data,
//             });

//             console.log("REQUEST SUCCESS");
//         } catch (error) {
//             console.error("REQUEST FAILED:", error);

//             results.push({
//                 success: false,
//                 payload,
//                 error,
//             });
//         }
//     }

//     return results;
// }