const StatusHandler = ({
    isOnline = true,
    isLoading = false,
    error = null,
    isEmpty = false,
    emptyMessage = "No data found",
    loadingMessage = "Loading...",
    errorMessage = "Something went wrong",
    children,
}) => {
    if (!isOnline) {
        return (
            <div className="w-full text-red-500 text-lg flex justify-center py-3 capitalize">
                🚨 Internet disconnected
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="w-full animate-pulse text-important text-lg flex justify-center py-3 capitalize">
                {loadingMessage}
            </div>
        );
    }
    if (isEmpty) {
        return (
            <div className="w-full text-important text-lg flex justify-center py-3 capitalize">
                {emptyMessage}
            </div>
        );
    }
    if (error) {
        return (
            <div className="w-full text-red-500 text-lg flex justify-center py-3 capitalize">
                {errorMessage}
            </div>
        );
    }



    return <>{children}</>;
};

export default StatusHandler;
