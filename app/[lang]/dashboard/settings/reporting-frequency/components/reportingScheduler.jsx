"use client";

import { useMemo, useState } from "react";
import FrequencySelector from "./FrequencySelector";
import ReportsSelector from "./ReportsSelector";
import SummaryCard from "./SummaryCard";
import {
  frequencyOptions,
  reportsMock,
  recipientsMock,
} from "./reportingMock";

function cloneReports() {
  return reportsMock.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item })),
  }));
}

const initialFrequencyState = {
  daily: {
    reports: cloneReports(),
    recipients: recipientsMock,
    schedule: {
      time: "08:00",
    },
  },
  weekly: {
    reports: cloneReports(),
    recipients: [],
    schedule: {
      day: "Monday",
      time: "08:00",
    },
  },
  monthly: {
    reports: cloneReports(),
    recipients: [],
    schedule: {
      day: "1",
      time: "08:00",
    },
  },
  quarterly: {
    reports: cloneReports(),
    recipients: [],
    schedule: {
      day: "1",
      time: "08:00",
    },
  },
};

export default function ReportingScheduler() {
  const [frequency, setFrequency] = useState("weekly");
  const [frequencyData, setFrequencyData] = useState(initialFrequencyState);

  const currentData = frequencyData[frequency];
  const reports = currentData.reports;
  const recipients = currentData.recipients;
  const schedule = currentData.schedule;

  const totalReports = useMemo(() => {
    return reports.reduce((sum, group) => sum + group.items.length, 0);
  }, [reports]);

  const selectedReports = useMemo(() => {
    return reports.reduce((sum, group) => {
      return sum + group?.items?.filter((item) => item.checked).length;
    }, 0);
  }, [reports]);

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

  function toggleItem(groupId, itemId) {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((group) => {
        if (group.id !== groupId) return group;

        return {
          ...group,
          items: group.items.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          ),
        };
      }),
    }));
  }

  function toggleGroup(groupId) {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((group) => {
        if (group.id !== groupId) return group;

        const allChecked = group.items.every((item) => item.checked);

        return {
          ...group,
          items: group.items.map((item) => ({
            ...item,
            checked: !allChecked,
          })),
        };
      }),
    }));
  }

  function selectAllReports() {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((group) => ({
        ...group,
        items: group.items.map((item) => ({ ...item, checked: true })),
      })),
    }));
  }

  function clearReports() {
    updateCurrentFrequencyData((current) => ({
      ...current,
      reports: current.reports.map((group) => ({
        ...group,
        items: group.items.map((item) => ({ ...item, checked: false })),
      })),
    }));
  }

  const allRecipientReferences = useMemo(() => {
    const result = [];

    Object.entries(frequencyData).forEach(([key, data]) => {
      data.recipients.forEach((email) => {
        if (key !== frequency && !recipients.includes(email)) {
          result.push({
            frequency: key,
            email,
          });
        }
      });
    });

    return result;
  }, [frequencyData, frequency, recipients]);

  return (
    <section className="min-h-screen bg-[#0f1726] p-4 text-white">
      <div className="mx-auto grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-7">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide">
              Frequency
            </h2>
            <p className="mt-2 text-xs text-slate-300">
              How often should reports be delivered?
            </p>

            <FrequencySelector
              options={frequencyOptions}
              value={frequency}
              onChange={setFrequency}
            />
          </div>

          <ReportsSelector
            reports={reports}
            totalReports={totalReports}
            selectedReports={selectedReports}
            onToggleItem={toggleItem}
            onToggleGroup={toggleGroup}
            onSelectAll={selectAllReports}
            onClear={clearReports}
          />
        </div>

        <SummaryCard
          selectedReports={selectedReports}
          frequency={
            frequencyOptions.find((item) => item.id === frequency)?.title
          }
          frequencyKey={frequency}
          recipients={recipients}
          setRecipients={setRecipients}
          schedule={schedule}
          onScheduleChange={updateSchedule}
          recipientReferences={allRecipientReferences}
        />
      </div>
    </section>
  );
}   