import { useState } from 'react';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { registerLocale } from 'react-datepicker';
import ar from 'date-fns/locale/ar';
import { format } from 'date-fns';
function DateTimeInput({ value, onChange, placeholder = "اختر التاريخ والوقت" }) {
    const [selectedDate, setSelectedDate] = useState(value ? new Date(value) : null);

    const handleChange = (date) => {
        setSelectedDate(date);
        if (date) {
            // تحويل التاريخ إلى التنسيق المطلوب YYYY-MM-DD HH:mm:ss
            const formattedDate = format(date, "yyyy-MM-dd HH:mm:ss");
            onChange(formattedDate);
        } else {
            onChange("");
        }
    };

    return (
        <div className="datetime-picker-wrapper">
            <DatePicker
                selected={selectedDate}
                onChange={handleChange}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="yyyy/MM/dd HH:mm"
                timeCaption="الوقت"
                placeholderText={placeholder}
                locale="ar" // اختياري
                className="form-control"
                wrapperClassName="w-100"
                isClearable
                minDate={new Date()}
                calendarClassName="rtl-support"
            />
        </div>
    );
}

export default DateTimeInput