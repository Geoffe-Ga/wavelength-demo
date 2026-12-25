// Railway settings for this site, read by the Railway CLI (`railway config plan`
// and `railway config apply`). Pushing this file changes nothing on Railway.
//
// railway.json still sets these for now, so keep the two the same until it is
// removed. Railway stops reading railway.json on 2027-01-01.
//
// Read the plan before applying it. Railway drops a volume mount, and some other
// settings, that this file leaves out, so stop if the plan removes anything.
import { defineRailway, project, service } from "railway/iac";

// A named partial only owns the service below, so applying this file leaves
// anything else in the project alone.
export const partial = "wavelength-demo";

export default defineRailway(() => {
  const site = service("wavelength-demo", {
    build: { builder: "NIXPACKS", buildCommand: "npm run build" },
    start: "npm run start",
    deploy: { restartPolicyType: "ON_FAILURE", restartPolicyMaxRetries: 10 },
  });

  // Variables stay in Railway: this file never reads or writes them.
  return project("wavelength-demo", {
    variables: { managed: false },
    resources: [site],
  });
});
