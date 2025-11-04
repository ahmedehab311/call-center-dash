import React from 'react'

function TableSkeleton ({ rows = 8, columns = 7 }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="animate-pulse">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <td key={colIndex} className="p-3">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export default TableSkeleton 