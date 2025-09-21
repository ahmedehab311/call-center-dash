import { Button } from "@/components/ui/button";
import useVoidOrder from "@/hooks/useVoidOrder";

const VoidButton = (props) => {
  const { handleVoidItems, loading } = useVoidOrder(props);

  return (
    <Button
      className="w-full"
      color="destructive"
      onClick={handleVoidItems}
      disabled={loading}
    >
      {loading ? "Voiding..." : "Void"}
    </Button>
  );
};

export default VoidButton;
