import { Button } from '@/components/ui/button'

function AddNavigationButton({ setOpen = false, isLoading = false, label }) {
    return (
        <Button
            className="capitalize"
            disabled={isLoading}
            onClick={() => setOpen(true)}
        >
            add {label}
        </Button>
    )
}

export default AddNavigationButton