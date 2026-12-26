/** "studio-year" is the plan "studio" paid once a year. */
export const planNameOf = (packageId: string) => packageId.replace(/-(month|year)$/, "");
