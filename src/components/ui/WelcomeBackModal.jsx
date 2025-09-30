// src/components/ui/WelcomeBackModal.jsx
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetCandidate } from "@/store/candidateSlice";
import { persistor } from "@/store"; // ensure you export persistor from src/store/index.js
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function WelcomeBackModal() {
  const dispatch = useDispatch();
  const candidate = useSelector((state) => state.candidate) || {};
  const [open, setOpen] = useState(false);

  /**
   * sessionKey uniquely identifies the current saved session.
   * Use startedAt if available; fallback to email+name.
   */
  const sessionKey =
    candidate?.startedAt ||
    (candidate?.email || "") + "|" + (candidate?.name || "") ||
    "";

  useEffect(() => {
    // nothing to do if no useful session key yet
    if (!sessionKey) return;

    // check if we've already shown the modal for this session in this browser tab
    const shownFor = sessionStorage.getItem("welcomeShownFor");

    // show only if: progress exists, interview not completed, and we haven't shown it yet for this session
    if (candidate?.progress > 0 && !candidate?.interviewCompleted && shownFor !== sessionKey) {
      setOpen(true);
      try {
        sessionStorage.setItem("welcomeShownFor", sessionKey);
      } catch (e) {
        // sessionStorage can fail in some environments — ignore silently
      }
    }
  }, [sessionKey, candidate]);

  const handleResume = () => {
    setOpen(false);
  };

  const handleStartNew = async () => {
    try {
      sessionStorage.removeItem("welcomeShownFor");
    } catch (e) {}
    dispatch(resetCandidate());
    // purge persisted storage so a fresh state is truly clean
    try {
      await persistor.purge();
    } catch (e) {
      // ignore
    }
    setOpen(false);
    // reload to ensure UI + persisted store are fully clean
    window.location.reload();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Welcome Back 👋</DialogTitle>
          <DialogDescription>
            We found an unfinished interview from your last visit. Would you like to <strong>resume</strong> or <strong>start fresh</strong>?
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-end gap-3 mt-6">
          <Button onClick={handleResume}>Resume</Button>
          <Button variant="destructive" onClick={handleStartNew}>
            Start New
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
