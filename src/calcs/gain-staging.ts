/**
 * Compatibility re-export. Implementation lives in gain-staging-dbu-dbfs.ts.
 * Max SPL's limiter uses VRMS_REF_DBU (sqrt(0.6) V) for dBu. It does not import
 * dBuFromVrms; it applies 20 log10(U / VRMS_REF_DBU) itself.
 */
export {
	VRMS_REF_DBU,
	PLUS4_DBU,
	MINUS10_DBV,
	SPL_AT_1_PA,
	RANE_BAL_TO_UNBAL_DB,
	PLUS4_VS_MINUS10_DB,
	vrmsFromDbu,
	dBuFromVrms,
	dBvFromVrms,
	computeGainStaging,
	formatGainCopy,
	type GainMode,
	type GainStagingInput,
	type GainStagingSuccess,
	type GainStagingResult,
} from './gain-staging-dbu-dbfs.ts';
