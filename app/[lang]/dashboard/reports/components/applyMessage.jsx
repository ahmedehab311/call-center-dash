import React from 'react'

function ApplyMessage({message = "Apply filters to load this report."}) {
  return (
    <div className="h-full w-full flex items-center justify-center">
      <div className="capitalize text-lg text-center px-3">
        {message}
      </div>
    </div>
  )
}

export default ApplyMessage