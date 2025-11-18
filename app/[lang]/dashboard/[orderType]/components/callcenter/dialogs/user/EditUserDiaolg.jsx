import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { FaSpinner } from "react-icons/fa";
import toast from "react-hot-toast";
import { updateUserData } from "../../../../apICallCenter/apisUser";
import { useEffect } from "react";

function EditUserDialog({
  openEditDialog,
  setOpenEditDialog,
  selectedUser,
  handleSubmitEdit,
  registerEdit,
  errorsEdit,
  lodaingEditUserData,
  setLodaingEditUserData, refetch, selectedAddress, setSelectedAddress, token, apiBaseUrl, setValueEdit, setFocusEdit
}) {
  useEffect(() => {
    if (selectedUser?.id) {
      setValueEdit("username", selectedUser.user_name);
      setValueEdit("phone", selectedUser.phone);
      setValueEdit("phone2", selectedUser.phone2 || "");
      setValueEdit("email", selectedUser.email || "");
      setValueEdit("note", selectedUser.user.note || "");
    }
  }, [selectedUser, selectedAddress, setValueEdit]);

  const onSubmitEditUserData = async (data) => {
    console.log("data", data);

    setLodaingEditUserData(true);
    const formattedData = Object.entries({
      username: data.username,
      email: data.email,
      phone: data.phone,
      phone2: data.phone2,
      note: data.note,
      userId: selectedUser?.id,
      token: token,
      apiBaseUrl,
    }).reduce((acc, [key, value]) => {
      if (value) acc[key] = value;
      return acc;
    }, {});

    console.log("Formatted Data to Send:", formattedData);

    try {
      const response = await updateUserData(formattedData);
      console.log("response onsubmit", response);
      if (response?.response) {
        toast.success(response.message);
        refetch()
        setSelectedAddress((prevSelectedAddress) => ({
          ...prevSelectedAddress,
          address_name: data.address_name || prevSelectedAddress.address_name,
        }));
        setOpenEditDialog(false);
      } else {
        toast.error("something error");
      }
    } catch (error) {
      console.error("Error updating user data:", error);
    } finally {
      setLodaingEditUserData(false);
    }
  };

  useEffect(() => {
    function handleEnter(e) {
      if (!openEditDialog) return
      if (e.key === 'Enter') {
        e.preventDefault();

        handleSubmitEdit(onSubmitEditUserData)();

      }
    }
    window.addEventListener('keydown', handleEnter)
    return () => {
      window.removeEventListener('keydown', handleEnter)
    }

  }, [openEditDialog, onSubmitEditUserData, handleSubmitEdit])

  useEffect(() => {
    if (openEditDialog) {
      setTimeout(() => {
        setFocusEdit("username");
      }, 50);
    }
  }, [openEditDialog, setFocusEdit]);
  if (!openEditDialog || !selectedUser?.id) return null;

  return (
    <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
      <DialogContent size="2xl">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmitEdit(onSubmitEditUserData)} className="space-y-1">

          {/* --- Row 1: Username + Phone --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-important">
                Username
              </label>

              <Input
                id="username"
                type="text"
                placeholder="Username"
                {...registerEdit("username")}
                className={`${errorsEdit.username ? "mb-1" : "mb-4"} text-important`}
              />

              {errorsEdit.username && (
                <p className="text-red-500 text-sm my-1">{errorsEdit.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-important">
                Phone
              </label>

              <Input
                id="phone"
                type="number"
                placeholder="Phone"
                {...registerEdit("phone")}
                className={`${errorsEdit.phone ? "mb-1" : "mb-4"} text-important`}
              />

              {errorsEdit.phone && (
                <p className="text-red-500 text-sm my-1">{errorsEdit.phone.message}</p>
              )}
            </div>

          </div>

          {/* --- Row 2: Phone 2 + Email --- */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label htmlFor="phone2" className="block text-sm font-medium text-important">
                Phone 2
              </label>

              <Input
                id="phone2"
                type="number"
                placeholder="Phone 2"
                {...registerEdit("phone2")}
                className={`${errorsEdit.phone2 ? "mb-1" : "mb-4"} text-important`}
              />

              {errorsEdit.phone2 && (
                <p className="text-red-500 text-sm my-1">{errorsEdit.phone2.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-important">
                Email
              </label>

              <Input
                id="email"
                type="text"
                placeholder="Email"
                {...registerEdit("email")}
                className={`${errorsEdit.email ? "mb-1" : "mb-4"} text-important`}
              />

              {errorsEdit.email && (
                <p className="text-red-500 text-sm my-1">{errorsEdit.email.message}</p>
              )}

            </div>

          </div>

          {/* --- Comment --- */}
          <div>
            <label htmlFor="note" className="block text-sm font-medium text-important">
              Comment
            </label>

            <Textarea
              id="note"
              placeholder="note"
              {...registerEdit("note")}
              className={`${errorsEdit.note ? "mb-1" : "mb-4"} text-important`}
            />

            {errorsEdit.note && (
              <p className="text-red-500 text-sm my-1">{errorsEdit.note.message}</p>
            )}
          </div>

          {/* --- Buttons --- */}
          <DialogFooter className="flex justify-end items-center mt-6">
            {lodaingEditUserData ? (
              <Button type="submit" disabled className="w-[150px] flex items-center justify-center">
                <FaSpinner className="animate-spin mr-2" />
              </Button>
            ) : (
              <Button type="submit" className="w-[150px]">Save Changes</Button>
            )}
          </DialogFooter>

        </form>
      </DialogContent>
    </Dialog>
  );
}
export default EditUserDialog