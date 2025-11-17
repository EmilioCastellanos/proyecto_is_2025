import API from "./axios";

export const getNewFriend = async (searchTerm) => {
  if (!searchTerm || !searchTerm.trim()) return [];

  try {
    const res = await API.get(`/friends/search`, {
      params: { q: searchTerm },
      withCredentials: true,
    });

    return res.data; // axios coloca la data en res.data
  } catch (error) {
    console.error("Error en getNewFriend:", error);
    return [];
  }
};


export const getFriendsList = async (userId) => {
  try {
    const res = await API.get(`/friends/list`, {
      withCredentials: true,
    });
    return res.data;
  } catch (error) {
    console.error("Error en getFriendsList:", error);
    return [];
  }
};

export const deleteFriend = async (friendId) => {
  try {
    const res = await API.delete(`/friends/${friendId}`, {
      withCredentials: true,
    });
    return res.data;
  } catch (error) {
    console.error("Error en deleteFriend:", error);
    throw error;
  }
};

export const sendFriendRequest = async (friendId) => {
  try {
    const res = await API.post(
      `/friends/request`,
      { friendId },
      { withCredentials: true }
    );
    return res.data;
  } catch (error) {
    console.error("Error en sendFriendRequest:", error);
    throw error;
  }
};

export const getPendingRequests = async () => {
  try {
    const res = await API.get(`/friends/pending`, {
      withCredentials: true,
    });
    return res.data;
  } catch (error) {
    console.error("Error en getPendingRequests:", error);
    return [];
  }
};

export const acceptFriendRequest = async (friendId) => {
  try {
    const res = await API.post(`/friends/request/${friendId}/accept`, {}, { withCredentials: true });
    return res.data;
  } catch (error) {
    console.error("Error en acceptFriendRequest:", error);
    throw error;
  }
};

export const denyFriendRequest = async (friendId) => {
  try {
    const res = await API.post(`/friends/request/${friendId}/deny`, {}, { withCredentials: true });
    return res.data;
  } catch (error) {
    console.error("Error en denyFriendRequest:", error);
    throw error;
  }
};