export function mapFilters(filterArray: string[]) {
  return {
    animals: filterArray.includes('animals'),
    luggage: filterArray.includes('luggage'),
    smoker: filterArray.includes('smoker'),
    ac: filterArray.includes('ac'),
    music: filterArray.includes('music'),
    stops: filterArray.includes('stops'),
    disabled: filterArray.includes('disabled'),
    plugs: filterArray.includes('plugs'),
    recliningSeats: filterArray.includes('recliningSeats'),
    max2: filterArray.includes('max2'),
    instantBooking: filterArray.includes('instantBooking'),
    femmes: filterArray.includes('femmes'),
  };
}
