"use client";

import { useMemo, useState } from "react";
import FrequencySelector from "./frequencySelector";
import ReportsSelector from "./reportsSelector";
import SummaryCard from "./summaryCard";
import {
  frequencyOptions,
  reportsMock,
  recipientsMock,
} from "./reportingMock";
import { sendEmailReportSchedulesOneByOne } from "./apis/emailReportsApi";
import toast from "react-hot-toast";
import { Card } from "@/components/ui/card";

function cloneReports() {
  return reportsMock.map((report) => ({ ...report }));
}

function getDefaultSchedule(frequency) {
  if (frequency === "daily") return { time: "08:00" };

  if (frequency === "weekly") {
    return {
      day: "Monday",
      time: "08:00",
    };
  }

  return {
    day: "1",
    time: "08:00",
  };
}

function createInitialFrequencyState() {
  return frequencyOptions.reduce((result, option) => {
    result[option.id] = {
      reports: cloneReports(),
      recipients: [],
      schedule: {},
    };

    return result;
  }, {});
}

export default function ReportingScheduler() {
  const [frequency, setFrequency] = useState("daily");
  const [frequencyData, setFrequencyData] = useState(
    createInitialFrequencyState
  );
  const [isScheduling, setIsScheduling] = useState(false);
  const currentData = frequencyData[frequency];
  const reports = currentData.reports;
  const recipients = currentData.recipients;
  const schedule = currentData.schedule;

  const totalReports = reports.length;

  const selectedReportIds = useMemo(() => {
    return reports.filter((report) => report.checked).map((report) => report.id);
  }, [reports]);
  const frequencyStatuses = useMemo(() => {
    return Object.entries(frequencyData).reduce((result, [key, data]) => {
      const reportsCount = data.reports.filter((report) => report.checked).length;
      const emailsCount = data.recipients.length;

      result[key] = {
        reportsCount,
        emailsCount,
        ready: reportsCount > 0 && emailsCount > 0,
        incomplete:
          (reportsCount > 0 && emailsCount === 0) ||
          (emailsCount > 0 && reportsCount === 0),

        empty: reportsCount === 0 && emailsCount === 0,
      };

      return result;
    }, {});
  }, [frequencyData]);
  const selectedReports = selectedReportIds.length;

  const selectedFrequencyTitle =
    frequencyOptions.find((item) => item.id === frequency)?.title || frequency;

  function updateCurrentFrequencyData(updater) {
    setFrequencyData((prev) => ({
      ...prev,
      [frequency]: updater(prev[frequency]),
    }));
  }

  function setRecipients(nextRecipients) {
    updateCurrentFrequencyData((current) => ({
      ...current,
      recipients:
        typeof nextRecipients === "function"
          ? nextRecipients(current.recipients)
          : nextRecipients,
    }));
  }

  function updateSchedule(key, value) {
    updateCurrentFrequencyData((current) => ({
      ...current,
      schedule: {
        ...current.schedule,
        [key]: value,
      },
    }));
  }

  function toggleReport(reportId) {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((report) =>
        report.id === reportId
          ? { ...report, checked: !report.checked }
          : report
      ),
    }));
  }

  function selectAllReports() {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((report) => ({
        ...report,
        checked: true,
      })),
    }));
  }

  function clearReports() {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((report) => ({
        ...report,
        checked: false,
      })),
    }));
  }

  function resetCurrentFrequency() {
    updateCurrentFrequencyData(() => ({
      reports: cloneReports(),
      recipients: [],
      schedule: getDefaultSchedule(frequency),
    }));
  }

  const FIXED_REPEAT_DAY = "sunday";

  function buildScheduleName(repeatPeriod) {
    return `${repeatPeriod} ${FIXED_REPEAT_DAY} Management Pack`;
  }

  function buildSchedulePayloads() {
    return Object.entries(frequencyData)
      .map(([repeatPeriod, data]) => {
        const reportIds = data.reports
          .filter((report) => report.checked)
          .map((report) => report.id);

        return {
          emails: data.recipients,
          reports: reportIds,
          repeat_period: [repeatPeriod],
          repeat_day: FIXED_REPEAT_DAY,
          schedule_name: buildScheduleName(repeatPeriod),
        };
      })
      .filter((item) => item.emails.length > 0 && item.reports.length > 0);
  }
  function resetAllFrequencies() {
    setFrequencyData(createInitialFrequencyState());
    setFrequency("daily");
  }
  async function handleSchedule() {
    const schedules = buildSchedulePayloads();

    // console.log("READY SCHEDULES:", schedules);

    if (schedules.length === 0) {
      console.log("No valid schedules to send");
      return;
    }

    try {
      setIsScheduling(true);
      schedules.forEach((schedule, index) => {
        console.log(`REQUEST ${index + 1} of ${schedules.length}`);
        console.log("Body:", schedule);
      });

      const results = await sendEmailReportSchedulesOneByOne(schedules);

      // console.log("SUCCESS RESULTS:", results);
      toast.success("All schedules sent successfully");
      resetAllFrequencies();
    } catch (error) {
      console.error("FAILED:", error);
      toast.error("Failed to send schedules");
    } finally {
      setIsScheduling(false);
    }
  }
  const hasAnyReadySchedule = useMemo(() => {
    return Object.values(frequencyStatuses).some((status) => status.ready);
  }, [frequencyStatuses]);

  const recommendedRecipients = useMemo(() => {
    const currentRecipients = new Set(recipients);
    const emailMap = new Map();

    Object.entries(frequencyData).forEach(([key, data]) => {
      if (key === frequency) return;

      data.recipients.forEach((email) => {
        if (currentRecipients.has(email)) return;

        if (!emailMap.has(email)) {
          emailMap.set(email, {
            email,
            frequency:
              frequencyOptions.find((item) => item.id === key)?.title || key,
          });
        }
      });
    });

    return Array.from(emailMap.values());
  }, [frequencyData, frequency, recipients]);
  return (
    <Card className="p-2">
      <div>
        <div className="mb-7">
          <h2 className="text-sm font-bold uppercase tracking-wide">
            Frequency
          </h2>
          <p className="mt-2 text-xs ">
            How often should reports be delivered?
          </p>

          <FrequencySelector
            options={frequencyOptions}
            value={frequency}
            onChange={setFrequency}
            statuses={frequencyStatuses}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <ReportsSelector
            reports={reports}
            totalReports={totalReports}
            selectedReports={selectedReports}
            onToggleReport={toggleReport}
            onSelectAll={selectAllReports}
            onClear={clearReports}
          />

          <SummaryCard
            selectedReports={selectedReports}
            totalReports={totalReports}
            frequency={selectedFrequencyTitle}
            frequencyKey={frequency}
            recipients={recipients}
            setRecipients={setRecipients}
            schedule={schedule}
            onScheduleChange={updateSchedule}
            selectedReportIds={selectedReportIds}
            onReset={resetCurrentFrequency}
            onSchedule={handleSchedule}
            canSchedule={hasAnyReadySchedule}
            references={recommendedRecipients}
            isScheduling={isScheduling}
          />
        </div>
      </div>
    </Card>
  );
}