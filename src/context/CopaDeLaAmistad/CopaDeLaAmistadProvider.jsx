import { useState, useEffect } from "react";
import { CopaDeLaAmistadContext } from "./CopaDeLaAmistadContext";
import * as postService from "../../services/postService";
import * as attendeeService from "../../services/attendeeService";
import * as participantService from "../../services/participantService";

export const CopaDeLaAmistadProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [attendees, setAttendees] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribePosts = postService.subscribeToPosts(setPosts);
    const unsubscribeAttendees =
      attendeeService.subscribeToAttendees(setAttendees);
    const unsubscribeParticipants =
      participantService.subscribeToParticipants(setParticipants);

    setLoading(false);

    return () => {
      unsubscribePosts();
      unsubscribeAttendees();
      unsubscribeParticipants();
    };
  }, []);

  const value = {
    posts,
    attendees,
    participants,
    loading,
    ...postService,
    ...attendeeService,
    ...participantService,
  };

  return (
    <CopaDeLaAmistadContext.Provider value={value}>
      {children}
    </CopaDeLaAmistadContext.Provider>
  );
};
