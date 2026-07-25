import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const VERIFIER_ADDRESS = "0xd5077b67dcb56caC8b270C7788FC3E6ee03F17B9";
const ATTESTER_ID = "0xd99b42e778498aa3c9c1f6a012359130252780511687a35982e8e52735453034";

export default buildModule("GiwaGrantsModule", (m) => {
  const verifier = m.getParameter("verifier", VERIFIER_ADDRESS);
  const attesterId = m.getParameter("attesterId", ATTESTER_ID);

  const giwaGrants = m.contract("GiwaGrants", [verifier, attesterId]);

  return { giwaGrants };
});
