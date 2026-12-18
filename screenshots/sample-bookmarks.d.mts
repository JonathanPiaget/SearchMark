type SampleTab = { url: string; title: string };

export type SampleFolder = {
	folder: string;
	items?: SampleTab[];
	children?: SampleFolder[];
};

export const SAMPLE_TAB: SampleTab;
export const BOOKMARKED_TAB: SampleTab;
export const SAMPLE_BOOKMARKS: SampleFolder[];
