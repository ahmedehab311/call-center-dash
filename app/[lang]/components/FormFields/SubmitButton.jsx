import { Button } from "@/components/ui/button";
import React from "react";

function SubmitButton({ label, isEditing }) {
  return (
    <Button type="submit" className='capitalize ' disabled={isEditing}>
      {/* {label} */}
      save changes
    </Button>
  );
}

export default SubmitButton;
