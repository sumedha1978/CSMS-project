import {
    Paper,
    Typography,
    Box,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Link
} from '@mui/material';

const sites = [
    { rank: 1, site: 'Pune EV Hub Center', score: 92, uptime: '99.2%' },
    { rank: 2, site: 'Mumbai EV Plaza', score: 88, uptime: '98.1%' },
    { rank: 3, site: 'Bengaluru EV Hub', score: 85, uptime: '97.6%' },
    { rank: 4, site: 'Delhi EV center', score: 82, uptime: '93.6%' },
    { rank: 5, site: 'Hyderabad EV Center', score: 79, uptime: '91.2%' }
];

export default function TopPerformingSites() {
    return (
        <Paper sx={{
            p: 1,
            height: '210px',
            display: 'flex',
            flexDirection: 'column',
        }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 1,
                    width: '100%'
                }}
            >
                <Typography sx={{ p:0, fontWeight: 600, whiteSpace: 'nowrap', fontSize: '14px' }}>
                    Top Performing Sites
                </Typography>

                <Link underline="none" sx={{ p:0, cursor: 'pointer', fontWeight: 600, fontSize: '12px', color: '#2563EB' }}>
                    View All
                </Link>
            </Box>

            <Box sx={{paddingTop:0, border: '1px solid #F1F5F9', overflow: 'auto', flexGrow: 1 }}>
                <Table stickyHeader size="small" sx={{ '& .MuiTableCell-root': { padding: '2px 8px', fontSize: '12px' } }}>
                    <TableHead sx={{ '& .MuiTableCell-head': { padding: '4px 8px', fontSize: '12px' } }}>
                        <TableRow>
                            <TableCell align='center'>RANK</TableCell>
                            <TableCell align='center'>SITE</TableCell>
                            <TableCell align='center'>HEALTH SCORE</TableCell>
                            <TableCell align='center'>UPTIME</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {sites.map(site => (
                            <TableRow key={site.rank}>
                                <TableCell align='center'>{site.rank}</TableCell>
                                <TableCell align='center'>{site.site}</TableCell>
                                <TableCell align='center'>
                                    <Box
                                        sx={{
                                            bgcolor: '#dcfce7',
                                            color: '#16a34a',
                                            fontWeight: '600',
                                            textAlign: 'center', 
                                            px: 1,
                                            py: 0.2,
                                            borderRadius: 1,
                                            display: 'inline-block'
                                        }}
                                    >
                                        {site.score}
                                    </Box>
                                </TableCell>
                                <TableCell align='center'>{site.uptime}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Box>
        </Paper>
    );
}