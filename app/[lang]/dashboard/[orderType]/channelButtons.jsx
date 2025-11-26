const channelsStatic = [
  { id: 1, name: "Talabat", code: "1012" },
  { id: 2, name: "Elmenus", code: "1111" },
  { id: 3, name: "Halan", code: "01014097665" },
];

function ChannelButtons({ onSelectChannel }) {
  return (
    <div className="flex gap-3 mt-4 mb-6">
      {channelsStatic.map((c) => (
        <button
          key={c.id}
          className="px-4 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
          onClick={() => onSelectChannel(c.code)}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
export default ChannelButtons;