import { Button } from "@/components/ui/button";

// function SubmitButton({ label, isEditing }) {
//   if (!isEditing) return null;
//   return (

//     <Button type="submit" color="success" className='capitalize ' >
//       save changes
//     </Button>
//   );
// }


function SubmitButton({ label, isEditing }) {
  return (
    <>
      {!isEditing && (
        <Button type="submit" color="success" className="capitalize">
          save changes
        </Button>
      )}
    </>
  );
}

export default SubmitButton;