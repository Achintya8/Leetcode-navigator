async function main() {
  try {
    console.log('Testing connectivity to LeetCode API...');
    const res = await fetch('https://leetcode.com/api/problems/all/');
    if (!res.ok) {
      console.log('HTTP Error:', res.status, res.statusText);
    } else {
      const data: any = await res.json();
      console.log('Success! Stat count:', data.stat_status_pairs?.length);
      if (data.stat_status_pairs?.length > 0) {
        console.log('Sample stat:', JSON.stringify(data.stat_status_pairs[0], null, 2));
      }
    }
  } catch (err: any) {
    console.error('Failed to fetch:', err.message);
  }
}

main();
