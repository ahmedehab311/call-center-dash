import { Button } from "@/components/ui/button";
import { FaSpinner } from "react-icons/fa";

// function SubmitButton({ label, isEditing }) {
//   if (!isEditing) return null;
//   return (

//     <Button type="submit" color="success" className='capitalize ' >
//       save changes
//     </Button>
//   );
// }


function SubmitButton({ label, isEditing, loading }) {
  return (
    <>
      {loading ? (
        <Button
          type="submit"
          disabled
          color="success"
          className="w-[150px] flex items-center justify-center"
        >
          <FaSpinner className="animate-spin mr-2" />
        </Button>
      ) : !isEditing ? (
        <Button type="submit" color="success" className="capitalize">
          save changes
        </Button>
      ) : null}


    </>
  );
}

export default SubmitButton;