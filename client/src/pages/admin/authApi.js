export async function loginAdmin(username, password) {
    const response = await fetch("/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            username,
            password,
        }),
    });

    const data = await response.json() ;


    if (!response.ok) {
         throw new Error(data.message || "Login Failed") ;
    }

    return data ; 
}


export async function getCurrentUser(accessToken, signal) {
  const response = await fetch("/auth/me", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
    signal,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Cannot load current user");
  }

  return data.user;
}
