import { useEffect, useState } from "react";
import { defaultStoreProfile, getStoreProfile, type StoreProfile } from "../services/storeProfileService";

export function useStoreProfile() {
  const [profile, setProfile] = useState<StoreProfile>(defaultStoreProfile);
  useEffect(() => {
    let active = true;
    void getStoreProfile().then((result) => { if (active && result.data?.[0]) setProfile(result.data[0]); });
    return () => { active = false; };
  }, []);
  return profile;
}
