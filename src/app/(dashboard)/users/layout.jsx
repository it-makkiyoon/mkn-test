import { UsersProvider } from "@/components/users/users-provider";

const UsersLayout = ({ children }) => {
  return <UsersProvider>{children}</UsersProvider>;
};

export default UsersLayout;