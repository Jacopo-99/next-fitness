export const getServerSession = async (authOptions: any) => {
  return {
    user: {
      email: "jacopo.loprete.99@gmail.com",
      name: "Jacopo",
      image: "https://lh3.googleusercontent.com/a/ACg8ocL...",
      id: "mock-user-id" // Ensure ID is present if pages were using it
    },
  };
};

export const authOptions = {};
