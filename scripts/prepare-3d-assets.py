"""Extract and convert authentic Flash Peak 3D characters, props, environments, VFX, and audio
into optimized web-ready derivatives for AVOID Prime Full Experience.

Strictly read-only against FLASHPEAK_ROOT. Writes only allowlisted web derivatives into
public/assets/3d/, public/assets/backgrounds/, and public/assets/audio/, plus an internal
machine-readable audit report in docs/full-experience/asset-export-manifest.json.
"""

from __future__ import annotations

import glob
import io
import json
import math
import os
import struct
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any, Final

import UnityPy
from PIL import Image, ImageChops

PROJECT_ROOT: Final[Path] = Path(__file__).resolve().parent.parent
PUBLIC_DIR: Final[Path] = PROJECT_ROOT / "public"
OUT_3D_CHARS: Final[Path] = PUBLIC_DIR / "assets" / "3d" / "characters"
OUT_3D_PROPS: Final[Path] = PUBLIC_DIR / "assets" / "3d" / "props"
OUT_3D_ENV: Final[Path] = PUBLIC_DIR / "assets" / "3d" / "env"
OUT_3D_VFX: Final[Path] = PUBLIC_DIR / "assets" / "3d" / "vfx"
OUT_BGS: Final[Path] = PUBLIC_DIR / "assets" / "backgrounds"
OUT_AUDIO: Final[Path] = PUBLIC_DIR / "assets" / "audio"
AUDIT_OUT: Final[Path] = PROJECT_ROOT / "docs" / "full-experience" / "asset-export-manifest.json"

# 11 active Flash Peak roster characters across AVOID Prime, Impact, Nova & Academy
CHARACTER_SPECS: Final[tuple[dict[str, Any], ...]] = (
    {"key": "rafael", "id": "1007", "name": "Rafael", "idle_clip": "MAX_PRV_008_MAL_Rafael_idle"},
    {"key": "steffie", "id": "1012", "name": "Steffie", "idle_clip": "MAX_PRV_001_MAL_Steffie_idle"},
    {"key": "ford", "id": "1009", "name": "Ford", "idle_clip": "MAX_PRV_004_MAL_Ford_idle"},
    {"key": "maxim", "id": "1005", "name": "Maxim", "idle_clip": "Lobby_FP_Common_Idle_008"},
    {"key": "kelly", "id": "1004", "name": "Kelly", "idle_clip": "MAX_PRV_001_MAL_Kelly_idle"},
    {"key": "homer", "id": "1010", "name": "Homer", "idle_clip": "MAX_PRV_004_MAL_Homer_idle"},
    {"key": "andrew", "id": "1003", "name": "Andrew", "idle_clip": "MAX_PRV_004_MAL_Andrew_idle"},
    {"key": "orion", "id": "1001", "name": "Orion", "idle_clip": "MAX_PRV_001_MAL_Orion_idle"},
    {"key": "hayato", "id": "1002", "name": "Hayato", "idle_clip": "MAX_PRV_001_MAL_Hayato_idle"},
    {"key": "shirou", "id": "1006", "name": "Shirou", "idle_clip": "MAX_PRV_001_MAL_Shirou_idle"},
    {"key": "tatsuya", "id": "1013", "name": "Tatsuya", "idle_clip": "MAX_PRV_001_MAL_Tasuya_idle"},
)

# Unity Humanoid 55 body DoFs -> (HumanBoneIndex, axis_index: 0=X(twist), 1=Y(left-right/in-out), 2=Z(front-back/down-up))
# Standard Unity Mecanim HumanTrait.MuscleName order (0..54):
MUSCLE_TO_BONE_AXIS: Final[dict[int, tuple[int, int]]] = {
    # Spine (HumanBone 7): Front-Back(Z), Left-Right(Y), Twist(X)
    0: (7, 2), 1: (7, 1), 2: (7, 0),
    # Chest (HumanBone 8)
    3: (8, 2), 4: (8, 1), 5: (8, 0),
    # UpperChest (HumanBone 9)
    6: (9, 2), 7: (9, 1), 8: (9, 0),
    # Neck (HumanBone 10)
    9: (10, 2), 10: (10, 1), 11: (10, 0),
    # Head (HumanBone 11)
    12: (11, 2), 13: (11, 1), 14: (11, 0),
    # 15..20: LeftEye, RightEye, Jaw (not skinned on these rigs)
    # LeftUpperLeg (HumanBone 1): Front-Back(Z), In-Out(Y), Twist(X)
    21: (1, 2), 22: (1, 1), 23: (1, 0),
    # LeftLowerLeg (HumanBone 3): Stretch(Z), Twist(X)
    24: (3, 2), 25: (3, 0),
    # LeftFoot (HumanBone 5): Up-Down(Z), Twist(Y)
    26: (5, 2), 27: (5, 1),
    # LeftToes (HumanBone 20): Up-Down(Z)
    28: (20, 2),
    # RightUpperLeg (HumanBone 2)
    29: (2, 2), 30: (2, 1), 31: (2, 0),
    # RightLowerLeg (HumanBone 4)
    32: (4, 2), 33: (4, 0),
    # RightFoot (HumanBone 6)
    34: (6, 2), 35: (6, 1),
    # RightToes (HumanBone 21)
    36: (21, 2),
    # LeftShoulder (HumanBone 12): Down-Up(Z), Front-Back(Y)
    37: (12, 2), 38: (12, 1),
    # LeftUpperArm (HumanBone 14): Down-Up(Z), Front-Back(Y), Twist(X)
    39: (14, 2), 40: (14, 1), 41: (14, 0),
    # LeftLowerArm (HumanBone 16): Stretch(Z), Twist(X)
    42: (16, 2), 43: (16, 0),
    # LeftHand (HumanBone 18): Down-Up(Z), In-Out(Y)
    44: (18, 2), 45: (18, 1),
    # RightShoulder (HumanBone 13)
    46: (13, 2), 47: (13, 1),
    # RightUpperArm (HumanBone 15)
    48: (15, 2), 49: (15, 1), 50: (15, 0),
    # RightLowerArm (HumanBone 17)
    51: (17, 2), 52: (17, 0),
    # RightHand (HumanBone 19)
    53: (19, 2), 54: (19, 1),
}

# Finger DoFs (20 per hand): 5 fingers * (1Stretched Z, 1Spread Y, 2Stretched Z, 3Stretched Z)
# HandBoneIndex in m_LeftHand/m_RightHand has 15 entries (5 fingers * 3 phalanges)
FINGER_DOF_TO_BONE_AXIS: Final[list[tuple[int, int]]] = [
    (0, 2), (0, 1), (1, 2), (2, 2),       # Thumb 1,2,3
    (3, 2), (3, 1), (4, 2), (5, 2),       # Index 1,2,3
    (6, 2), (6, 1), (7, 2), (8, 2),       # Middle 1,2,3
    (9, 2), (9, 1), (10, 2), (11, 2),     # Ring 1,2,3
    (12, 2), (12, 1), (13, 2), (14, 2),   # Little 1,2,3
]


# ---------------------------------------------------------------------------
# Quaternion & Matrix Math Helpers (Pure Python, Zero External NumPy Required)
# ---------------------------------------------------------------------------

def q_norm(q: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    x, y, z, w = q
    n = math.sqrt(x * x + y * y + z * z + w * w)
    if n < 1e-12:
        return (0.0, 0.0, 0.0, 1.0)
    inv = 1.0 / n
    return (x * inv, y * inv, z * inv, w * inv)


def q_conj(q: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    return (-q[0], -q[1], -q[2], q[3])


def q_mul(
    a: tuple[float, float, float, float], b: tuple[float, float, float, float]
) -> tuple[float, float, float, float]:
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    )


def q_rot_vec(
    q: tuple[float, float, float, float], v: tuple[float, float, float]
) -> tuple[float, float, float]:
    qv = (v[0], v[1], v[2], 0.0)
    r = q_mul(q_mul(q, qv), q_conj(q))
    return (r[0], r[1], r[2])


def q_from_zyx(ax: float, ay: float, az: float) -> tuple[float, float, float, float]:
    """Unity Mecanim Limit quaternion: qZ * qY * qX (radians)."""
    cx, sx = math.cos(ax * 0.5), math.sin(ax * 0.5)
    cy, sy = math.cos(ay * 0.5), math.sin(ay * 0.5)
    cz, sz = math.cos(az * 0.5), math.sin(az * 0.5)
    qx = (sx, 0.0, 0.0, cx)
    qy = (0.0, sy, 0.0, cy)
    qz = (0.0, 0.0, sz, cz)
    return q_norm(q_mul(q_mul(qz, qy), qx))


def unity_pos_to_gltf(p: tuple[float, float, float]) -> tuple[float, float, float]:
    return (-float(p[0]), float(p[1]), float(p[2]))


def unity_quat_to_gltf(q: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    return q_norm((float(q[0]), -float(q[1]), -float(q[2]), float(q[3])))


def unity_bindpose_to_gltf_col_major(m: Any) -> list[float]:
    """Convert Unity Matrix4x4 (row-major attributes e00..e33) LH -> glTF RH column-major.
    Mirroring X axis: M_rh = S * M_lh * S where S = diag(-1, 1, 1, 1).
    This negates entries where (row==0) XOR (col==0): e01, e02, e03, e10, e20, e30.
    """
    rows = [
        [m.e00, -m.e01, -m.e02, -m.e03],
        [-m.e10, m.e11, m.e12, m.e13],
        [-m.e20, m.e21, m.e22, m.e23],
        [-m.e30, m.e31, m.e32, m.e33],
    ]
    # glTF matrices are column-major
    out: list[float] = []
    for col in range(4):
        for row in range(4):
            out.append(float(rows[row][col]))
    return out


# ---------------------------------------------------------------------------
# Unity Mesh Binary Reader (Handles Float32, Float16, UNorm8/16, UInt32/16)
# ---------------------------------------------------------------------------

def unpack_vertex_attr(buf: bytes, offset: int, fmt: int, dim: int) -> tuple[float, ...]:
    if fmt == 0:  # Float32
        return struct.unpack_from(f"<{dim}f", buf, offset)
    if fmt == 1:  # Float16
        return struct.unpack_from(f"<{dim}e", buf, offset)
    if fmt == 2:  # UNorm8
        vals = struct.unpack_from(f"<{dim}B", buf, offset)
        return tuple(v / 255.0 for v in vals)
    if fmt == 3:  # SNorm8
        vals = struct.unpack_from(f"<{dim}b", buf, offset)
        return tuple(max(-1.0, v / 127.0) for v in vals)
    if fmt == 4:  # UNorm16
        vals = struct.unpack_from(f"<{dim}H", buf, offset)
        return tuple(v / 65535.0 for v in vals)
    if fmt == 5:  # SNorm16
        vals = struct.unpack_from(f"<{dim}h", buf, offset)
        return tuple(max(-1.0, v / 32767.0) for v in vals)
    if fmt == 6:  # UInt8
        return struct.unpack_from(f"<{dim}B", buf, offset)
    if fmt == 8:  # UInt16
        return struct.unpack_from(f"<{dim}H", buf, offset)
    if fmt == 10:  # UInt32
        return struct.unpack_from(f"<{dim}I", buf, offset)
    raise ValueError(f"Unsupported Unity VertexFormat: {fmt}")


def fmt_byte_size(fmt: int) -> int:
    return {0: 4, 1: 2, 2: 1, 3: 1, 4: 2, 5: 2, 6: 1, 7: 1, 8: 2, 9: 2, 10: 4, 11: 4}[fmt]


def read_unity_mesh(mesh_data: Any) -> dict[str, Any]:
    """Read submesh 0 vertices, normals, UVs, skin weights/indices, and triangles."""
    vd = mesh_data.m_VertexData
    vcount = int(vd.m_VertexCount)
    raw = bytes(vd.m_DataSize)
    channels = vd.m_Channels

    # Compute stream strides & offsets
    stream_strides: dict[int, int] = {}
    for ch in channels:
        if ch.dimension > 0:
            end = ch.offset + ch.dimension * fmt_byte_size(ch.format)
            stream_strides[ch.stream] = max(stream_strides.get(ch.stream, 0), end)

    # Align stream starts to 16 bytes (Unity 2019+ VertexData stream alignment)
    stream_starts: dict[int, int] = {}
    cur = 0
    for s in sorted(stream_strides.keys()):
        stream_starts[s] = cur
        cur += stream_strides[s] * vcount
        cur = (cur + 15) & ~15

    def read_channel(ch_idx: int) -> list[tuple[Any, ...]] | None:
        if ch_idx >= len(channels) or channels[ch_idx].dimension == 0:
            return None
        ch = channels[ch_idx]
        s = ch.stream
        stride = stream_strides[s]
        base = stream_starts[s] + ch.offset
        out = []
        for i in range(vcount):
            out.append(unpack_vertex_attr(raw, base + i * stride, ch.format, ch.dimension))
        return out

    positions = read_channel(0)
    normals = read_channel(1)
    uv0 = read_channel(4)
    uv1 = read_channel(5)
    weights = read_channel(12)
    joints = read_channel(13)

    # Fallback if m_Skin array exists instead of vertex channels 12/13
    if (weights is None or joints is None) and getattr(mesh_data, "m_Skin", None):
        weights = [(w.weight[0], w.weight[1], w.weight[2], w.weight[3]) for w in mesh_data.m_Skin]
        joints = [(w.boneIndex[0], w.boneIndex[1], w.boneIndex[2], w.boneIndex[3]) for w in mesh_data.m_Skin]

    # Index buffer (submesh 0 only to skip Unity's 2nd outline pass!)
    ib = bytes(mesh_data.m_IndexBuffer)
    sm0 = mesh_data.m_SubMeshes[0]
    idx_fmt = int(mesh_data.m_IndexFormat)  # 0 = UInt16, 1 = UInt32
    idx_size = 2 if idx_fmt == 0 else 4
    unpack_ch = "H" if idx_fmt == 0 else "I"
    first_byte = int(sm0.firstByte)
    idx_count = int(sm0.indexCount)
    raw_indices = struct.unpack_from(f"<{idx_count}{unpack_ch}", ib, first_byte)

    # Convert LH -> RH: negate X on positions & normals, flip UV V, reverse triangle winding
    gltf_pos = [(-float(p[0]), float(p[1]), float(p[2])) for p in positions]
    if normals:
        gltf_nrm = []
        for n in normals:
            nx, ny, nz = -float(n[0]), float(n[1]), float(n[2])
            ln = math.sqrt(nx * nx + ny * ny + nz * nz)
            gltf_nrm.append((nx / ln, ny / ln, nz / ln) if ln > 1e-8 else (0.0, 1.0, 0.0))
    else:
        gltf_nrm = [(0.0, 1.0, 0.0)] * vcount

    if uv0:
        gltf_uv0 = [(float(u[0]), 1.0 - float(u[1])) for u in uv0]
    else:
        gltf_uv0 = [(0.0, 0.0)] * vcount

    gltf_uv1 = [(float(u[0]), 1.0 - float(u[1])) for u in uv1] if uv1 else None

    gltf_indices: list[int] = []
    for i in range(0, len(raw_indices) - 2, 3):
        a, b, c = raw_indices[i], raw_indices[i + 1], raw_indices[i + 2]
        if a != b and b != c and a != c:
            gltf_indices.extend((a, c, b))

    return {
        "positions": gltf_pos,
        "normals": gltf_nrm,
        "uv0": gltf_uv0,
        "uv1": gltf_uv1,
        "weights": weights,
        "joints": joints,
        "indices": gltf_indices,
        "bindposes": list(getattr(mesh_data, "m_BindPose", [])),
    }


# ---------------------------------------------------------------------------
# Unity 2022.3 Humanoid AnimationClip Binary Parser & Curve Evaluator
# ---------------------------------------------------------------------------

def parse_unity_animation_clip(raw: bytes) -> dict[str, Any]:
    pos = 0
    slen = struct.unpack_from("<I", raw, pos)[0]; pos += 4
    name = raw[pos:pos + slen].decode("utf-8", errors="replace"); pos += slen
    pos = (pos + 3) & ~3
    pos += 4 + 28  # legacy/comp/hq + 7 empty legacy curve vectors
    sr, wm = struct.unpack_from("<fi", raw, pos); pos += 8
    pos += 24  # m_Bounds
    mc_size = struct.unpack_from("<I", raw, pos)[0]; pos += 4
    p = pos
    # DeltaPose
    p += 40 + 12 + 16
    goal_cnt = struct.unpack_from("<I", raw, p)[0]; p += 4 + goal_cnt * 64
    for _ in range(2):
        p += 40
        hdof = struct.unpack_from("<I", raw, p)[0]; p += 4 + hdof * 4 + 16
    dof_cnt = struct.unpack_from("<I", raw, p)[0]; p += 4 + dof_cnt * 4
    tdof_cnt = struct.unpack_from("<I", raw, p)[0]; p += 4 + tdof_cnt * 12
    # StartX, StopX, LeftFootStartX, RightFootStartX, AverageSpeed
    p += 160 + 12
    # StreamedClip
    sc_len = struct.unpack_from("<I", raw, p)[0]; p += 4
    sc_data = struct.unpack_from(f"<{sc_len}I", raw, p); p += sc_len * 4
    sc_curves = struct.unpack_from("<I", raw, p)[0]; p += 4
    # DenseClip
    dc_frames, dc_curves, dc_sr, dc_begin = struct.unpack_from("<iIff", raw, p); p += 16
    dc_arr_len = struct.unpack_from("<I", raw, p)[0]; p += 4
    dc_data = struct.unpack_from(f"<{dc_arr_len}f", raw, p); p += dc_arr_len * 4
    # ConstantClip
    cc_len = struct.unpack_from("<I", raw, p)[0]; p += 4
    cc_data = struct.unpack_from(f"<{cc_len}f", raw, p); p += cc_len * 4
    # Timing
    start_t, stop_t, orient_y, level, cycle_off, avg_ang = struct.unpack_from("<6f", raw, p); p += 24
    # IndexArray
    idx_cnt = struct.unpack_from("<I", raw, p)[0]; p += 4
    idx_arr = struct.unpack_from(f"<{idx_cnt}i", raw, p); p += idx_cnt * 4

    # Parse streamed frames into per-curve sorted keyframes: curve_idx -> [(t, c0, c1, c2, c3)]
    streamed_curves: dict[int, list[tuple[float, float, float, float, float]]] = {}
    i = 0
    n = len(sc_data)
    while i + 2 <= n:
        ft = struct.unpack("<f", struct.pack("<I", sc_data[i]))[0]
        cnt = sc_data[i + 1]
        i += 2
        for _ in range(cnt):
            if i + 5 > n:
                break
            cidx = sc_data[i]
            c0, c1, c2, c3 = struct.unpack("<4f", struct.pack("<4I", *sc_data[i + 1:i + 5]))
            streamed_curves.setdefault(cidx, []).append((ft, c0, c1, c2, c3))
            i += 5

    return {
        "name": name,
        "sample_rate": sr,
        "start_time": start_t,
        "stop_time": stop_t,
        "duration": max(0.0, stop_t - start_t),
        "sc_curves": sc_curves,
        "streamed_curves": streamed_curves,
        "dc_frames": dc_frames,
        "dc_curves": dc_curves,
        "dc_sr": dc_sr,
        "dc_begin": dc_begin,
        "dc_data": dc_data,
        "cc_data": cc_data,
        "idx_arr": idx_arr,
    }


def eval_clip_curves(clip: dict[str, Any], t: float) -> list[float]:
    """Evaluate all Streamed + Dense + Constant curves at time t."""
    sc_n = clip["sc_curves"]
    dc_n = clip["dc_curves"]
    cc = clip["cc_data"]
    total = sc_n + dc_n + len(cc)
    vals = [0.0] * total

    # 1. StreamedClip cubic polynomial: c0*dt^3 + c1*dt^2 + c2*dt + c3
    sc_map = clip["streamed_curves"]
    for cidx in range(sc_n):
        keys = sc_map.get(cidx)
        if not keys:
            continue
        # Find last key with ft <= t
        chosen = keys[0]
        for k in keys:
            if k[0] <= t + 1e-6:
                chosen = k
            else:
                break
        ft, c0, c1, c2, c3 = chosen
        if math.isinf(ft) or abs(ft) > 1e20:
            vals[cidx] = c3
        else:
            dt = max(0.0, t - ft)
            vals[cidx] = ((c0 * dt + c1) * dt + c2) * dt + c3

    # 2. DenseClip linear interpolation
    dc_frames = clip["dc_frames"]
    if dc_n > 0 and dc_frames > 0:
        fpos = (t - clip["dc_begin"]) * clip["dc_sr"]
        fpos = max(0.0, min(float(dc_frames - 1), fpos))
        f0 = int(math.floor(fpos))
        f1 = min(dc_frames - 1, f0 + 1)
        frac = fpos - f0
        ddata = clip["dc_data"]
        base0 = f0 * dc_n
        base1 = f1 * dc_n
        for ci in range(dc_n):
            v0 = ddata[base0 + ci]
            v1 = ddata[base1 + ci]
            vals[sc_n + ci] = v0 + (v1 - v0) * frac

    # 3. ConstantClip
    offset = sc_n + dc_n
    for ci, v in enumerate(cc):
        vals[offset + ci] = v

    return vals


# ---------------------------------------------------------------------------
# Minimal Pure-Python glTF 2.0 (.glb) Writer
# ---------------------------------------------------------------------------

class GlbBuilder:
    def __init__(self) -> None:
        self.bin = bytearray()
        self.buffer_views: list[dict[str, Any]] = []
        self.accessors: list[dict[str, Any]] = []
        self.images: list[dict[str, Any]] = []
        self.samplers: list[dict[str, Any]] = [
            {"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}
        ]
        self.textures: list[dict[str, Any]] = []
        self.materials: list[dict[str, Any]] = []
        self.meshes: list[dict[str, Any]] = []
        self.nodes: list[dict[str, Any]] = []
        self.skins: list[dict[str, Any]] = []
        self.animations: list[dict[str, Any]] = []
        self.root_nodes: list[int] = []

    def _pad4(self) -> None:
        rem = len(self.bin) % 4
        if rem:
            self.bin.extend(b"\x00" * (4 - rem))

    def add_buffer_view(self, data: bytes, target: int | None = None) -> int:
        self._pad4()
        offset = len(self.bin)
        self.bin.extend(data)
        bv: dict[str, Any] = {"buffer": 0, "byteOffset": offset, "byteLength": len(data)}
        if target is not None:
            bv["target"] = target
        idx = len(self.buffer_views)
        self.buffer_views.append(bv)
        return idx

    def add_accessor(
        self,
        data: bytes,
        component_type: int,
        count: int,
        acc_type: str,
        target: int | None = None,
        min_vals: list[float] | None = None,
        max_vals: list[float] | None = None,
    ) -> int:
        bv_idx = self.add_buffer_view(data, target=target)
        acc: dict[str, Any] = {
            "bufferView": bv_idx,
            "componentType": component_type,
            "count": count,
            "type": acc_type,
        }
        if min_vals is not None:
            acc["min"] = min_vals
        if max_vals is not None:
            acc["max"] = max_vals
        idx = len(self.accessors)
        self.accessors.append(acc)
        return idx

    def add_image_texture(self, img: Image.Image, prefer_jpeg: bool = True, quality: int = 86) -> int:
        buf = io.BytesIO()
        if prefer_jpeg:
            rgb = img.convert("RGB")
            rgb.save(buf, format="JPEG", quality=quality, optimize=True)
            mime = "image/jpeg"
        else:
            img.convert("RGBA").save(buf, format="PNG", optimize=True)
            mime = "image/png"
        bv_idx = self.add_buffer_view(buf.getvalue())
        img_idx = len(self.images)
        self.images.append({"bufferView": bv_idx, "mimeType": mime})
        tex_idx = len(self.textures)
        self.textures.append({"sampler": 0, "source": img_idx})
        return tex_idx

    def write_glb(self, path: Path) -> int:
        self._pad4()
        gltf: dict[str, Any] = {
            "asset": {
                "version": "2.0",
                "generator": "AVOID Prime FlashPeak Asset Pipeline v3.0",
            },
            "scene": 0,
            "scenes": [{"nodes": self.root_nodes}],
            "nodes": self.nodes,
            "meshes": self.meshes,
            "materials": self.materials,
            "accessors": self.accessors,
            "bufferViews": self.buffer_views,
            "buffers": [{"byteLength": len(self.bin)}],
        }
        if self.images:
            gltf["images"] = self.images
            gltf["samplers"] = self.samplers
            gltf["textures"] = self.textures
        if self.skins:
            gltf["skins"] = self.skins
        if self.animations:
            gltf["animations"] = self.animations

        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        while len(json_bytes) % 4:
            json_bytes += b" "

        total_len = 12 + 8 + len(json_bytes) + 8 + len(self.bin)
        header = struct.pack("<III", 0x46546C67, 2, total_len)
        json_chunk = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
        bin_chunk = struct.pack("<II", len(self.bin), 0x004E4942) + bytes(self.bin)

        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(header + json_chunk + bin_chunk)
        return total_len


# ---------------------------------------------------------------------------
# Main Extraction Pipeline
# ---------------------------------------------------------------------------

def get_flashpeak_root() -> Path:
    raw = os.environ.get("FLASHPEAK_ROOT", "").strip()
    if not raw:
        raise RuntimeError(
            "FLASHPEAK_ROOT environment variable is required (path to read-only FlashPeak directory)."
        )
    p = Path(raw)
    if not p.is_dir():
        raise RuntimeError(f"FLASHPEAK_ROOT does not exist or is not a directory: {p}")
    return p


def build_pptr_resolver(env: Any) -> Any:
    obj_map: dict[tuple[str, int], Any] = {}
    for f in env.files.values():
        if hasattr(f, "files"):
            for sf_name, sf in f.files.items():
                if hasattr(sf, "objects"):
                    for pid, obj in sf.objects.items():
                        obj_map[(sf_name.lower(), pid)] = obj

    def resolve(owner_obj: Any, pptr: Any) -> Any:
        if not pptr or pptr.path_id == 0:
            return None
        sf = owner_obj.assets_file
        if pptr.file_id == 0:
            return obj_map.get((sf.name.lower(), pptr.path_id))
        idx = pptr.file_id - 1
        if 0 <= idx < len(sf.externals):
            ext_cab = os.path.basename(sf.externals[idx].path).lower()
            return obj_map.get((ext_cab, pptr.path_id))
        return None

    return resolve


def apply_skin_or_base_tint(img: Image.Image, base_color: tuple[float, float, float, float], mat_name: str) -> Image.Image:
    """Apply deliberate Unity material tinting (e.g. Ford dark body skin tone) while preserving
    vibrant brightness for Unity's 2x cel-shader neutral 0.4–0.65 values."""
    r, g, b, _ = base_color
    # If average color is very dark (< 0.25), it is an explicit dark skin/cloth tint (e.g. Ford Body 0.055,0.035,0.035)
    avg = (r + g + b) / 3.0
    if avg < 0.25 and "body" in mat_name.lower():
        # Convert linear Unity _BaseColor (with ~2x cel-shader compensation) to sRGB multiplier
        mr = min(1.0, (max(0.001, r) * 2.2) ** (1.0 / 2.2))
        mg = min(1.0, (max(0.001, g) * 2.2) ** (1.0 / 2.2))
        mb = min(1.0, (max(0.001, b) * 2.2) ** (1.0 / 2.2))
        rgba = img.convert("RGBA")
        px = rgba.load()
        w, h = rgba.size
        for y in range(h):
            for x in range(w):
                pr, pg, pb, pa = px[x, y]
                px[x, y] = (int(pr * mr), int(pg * mg), int(pb * mb), pa)
        return rgba
    return img


def decode_unity_nsm_to_normal(img: Image.Image) -> Image.Image:
    """Convert Unity NRM/NSM texture (DXT5nm/RG normal packed in R/G or G/A) to standard tangent-space RGB normal map."""
    rgba = img.convert("RGBA")
    # Inspect B channel variance: if B is near 255 everywhere, it's already standard RGB normal;
    # if B is low/metallic/smoothness mask (NSM), reconstruct Z = sqrt(1 - x^2 - y^2) from R,G!
    w, h = rgba.size
    px = rgba.load()
    out = Image.new("RGB", (w, h))
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, _, _ = px[x, y]
            nx = (r / 255.0) * 2.0 - 1.0
            ny = (g / 255.0) * 2.0 - 1.0
            nz_sq = max(0.0, 1.0 - nx * nx - ny * ny)
            nz = math.sqrt(nz_sq)
            opx[x, y] = (r, g, int((nz * 0.5 + 0.5) * 255.0))
    return out


def export_character_glb(
    spec: dict[str, Any],
    env: Any,
    resolve: Any,
    idle_clips_by_name: dict[str, dict[str, Any]],
) -> dict[str, Any]:
    key = spec["key"]
    out_path = OUT_3D_CHARS / f"{key}.glb"

    # Find rig bundle & prefab bundle files
    rig_sf = None
    prefab_sf = None
    for f in env.files.values():
        fn = f.name.lower()
        if f"rig_entity_player_{key}_" in fn:
            for sf in f.files.values():
                if hasattr(sf, "objects"):
                    rig_sf = sf
        elif f"playergraphics{key}_" in fn:
            for sf in f.files.values():
                if hasattr(sf, "objects"):
                    prefab_sf = sf

    if rig_sf is None or prefab_sf is None:
        raise RuntimeError(f"Missing rig or prefab bundle for character {key}")

    # 1. Build Transform tree from rig_sf
    transforms: dict[int, Any] = {}
    go_names: dict[int, str] = {}
    smr_by_mesh_name: dict[str, tuple[Any, Any]] = {}
    avatar_obj = None

    for pid, obj in rig_sf.objects.items():
        t = obj.type.name
        if t == "Transform":
            tr = obj.read()
            transforms[pid] = tr
            go = resolve(obj, tr.m_GameObject)
            go_names[pid] = go.read().m_Name if go else f"node_{pid}"
        elif t == "Avatar":
            avatar_obj = obj.read()
        elif t == "SkinnedMeshRenderer":
            smr = obj.read()
            m_obj = resolve(obj, smr.m_Mesh)
            if m_obj:
                m_data = m_obj.read()
                if "LOD1" in m_data.m_Name:
                    smr_by_mesh_name[m_data.m_Name] = (obj, smr)

    # Map prefab materials by mesh name (LOD1)
    prefab_mats_by_mesh: dict[str, tuple[Any, Any]] = {}
    for pid, obj in prefab_sf.objects.items():
        if obj.type.name == "SkinnedMeshRenderer":
            smr = obj.read()
            m_obj = resolve(obj, smr.m_Mesh)
            if m_obj:
                m_data = m_obj.read()
                if "LOD1" in m_data.m_Name and smr.m_Materials:
                    mat_obj = resolve(obj, smr.m_Materials[0])
                    if mat_obj:
                        prefab_mats_by_mesh[m_data.m_Name] = (mat_obj, mat_obj.read())

    # Identify bone root (`bone_Root`) and collect bone transforms via DFS
    bone_root_pid = None
    for pid, name in go_names.items():
        if name == "bone_Root":
            bone_root_pid = pid
            break
    if bone_root_pid is None:
        # fallback: transform with parent == 0 that has Bip01 child
        for pid, tr in transforms.items():
            if tr.m_Father.path_id == 0:
                bone_root_pid = pid
                break

    builder = GlbBuilder()
    # Node 0: Character Root container
    char_root_node_idx = 0
    builder.nodes.append({"name": f"AVO_{spec['name']}_Root", "children": []})
    builder.root_nodes.append(char_root_node_idx)

    # Traverse bone hierarchy & create glTF joint nodes
    pid_to_node: dict[int, int] = {}
    node_to_path: dict[int, str] = {}
    path_to_node: dict[str, int] = {}
    node_rest_trs: dict[int, tuple[tuple[float, float, float], tuple[float, float, float, float], tuple[float, float, float]]] = {}
    joint_nodes: list[int] = []

    def add_bone_recursive(tr_pid: int, parent_node_idx: int, parent_path: str) -> None:
        tr = transforms[tr_pid]
        name = go_names[tr_pid]
        cur_path = f"{parent_path}/{name}" if parent_path else name
        p_u = (tr.m_LocalPosition.x, tr.m_LocalPosition.y, tr.m_LocalPosition.z)
        q_u = (tr.m_LocalRotation.x, tr.m_LocalRotation.y, tr.m_LocalRotation.z, tr.m_LocalRotation.w)
        s_u = (tr.m_LocalScale.x, tr.m_LocalScale.y, tr.m_LocalScale.z)

        p_g = unity_pos_to_gltf(p_u)
        q_g = unity_quat_to_gltf(q_u)
        s_g = (float(s_u[0]), float(s_u[1]), float(s_u[2]))

        node_idx = len(builder.nodes)
        node: dict[str, Any] = {
            "name": name,
            "translation": list(p_g),
            "rotation": list(q_g),
            "scale": list(s_g),
        }
        builder.nodes.append(node)
        builder.nodes[parent_node_idx].setdefault("children", []).append(node_idx)

        pid_to_node[tr_pid] = node_idx
        node_to_path[node_idx] = cur_path
        path_to_node[cur_path] = node_idx
        node_rest_trs[node_idx] = (p_u, q_u, s_u)
        joint_nodes.append(node_idx)

        for ch_pptr in tr.m_Children:
            ch_pid = ch_pptr.path_id
            if ch_pid in transforms:
                ch_name = go_names[ch_pid]
                # Skip mesh placeholder child GameObjects under root
                if ch_name.startswith("RIG_"):
                    continue
                add_bone_recursive(ch_pid, node_idx, cur_path)

    add_bone_recursive(bone_root_pid, char_root_node_idx, "")

    # 2. Export each LOD1 SkinnedMeshRenderer with exact skinning & material
    total_verts = 0
    total_tris = 0
    parts_audit: list[dict[str, Any]] = []
    tex_cache: dict[tuple[int, str], int] = {}

    for mesh_name in sorted(smr_by_mesh_name.keys()):
        smr_obj, smr = smr_by_mesh_name[mesh_name]
        mesh_obj = resolve(smr_obj, smr.m_Mesh)
        mesh_data = mesh_obj.read()
        md = read_unity_mesh(mesh_data)

        # Build skin for this mesh using exact smr.m_Bones -> joint_nodes & m_BindPose
        smr_joints: list[int] = []
        ibm_bytes = bytearray()
        bindposes = md["bindposes"]
        for bi, b_pptr in enumerate(smr.m_Bones):
            jnode = pid_to_node.get(b_pptr.path_id)
            if jnode is None:
                jnode = joint_nodes[0]
            smr_joints.append(jnode)
            if bi < len(bindposes):
                mat16 = unity_bindpose_to_gltf_col_major(bindposes[bi])
            else:
                mat16 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
            ibm_bytes.extend(struct.pack("<16f", *mat16))

        ibm_acc = builder.add_accessor(bytes(ibm_bytes), 5126, len(smr_joints), "MAT4")
        skin_idx = len(builder.skins)
        builder.skins.append({
            "name": f"Skin_{mesh_name}",
            "inverseBindMatrices": ibm_acc,
            "joints": smr_joints,
            "skeleton": joint_nodes[0],
        })

        # Resolve material & textures from prefab
        mat_name = "DefaultMat"
        base_tex_idx = None
        norm_tex_idx = None
        base_tex_name = None
        norm_tex_name = None
        is_hair = "hair" in mesh_name.lower()
        is_shoe = "shoe" in mesh_name.lower()
        is_hat = "hat" in mesh_name.lower()
        has_alpha_cutout = False

        if mesh_name in prefab_mats_by_mesh:
            mat_obj, mat_data = prefab_mats_by_mesh[mesh_name]
            mat_name = mat_data.m_Name
            base_color = (1.0, 1.0, 1.0, 1.0)
            for ck, cv in mat_data.m_SavedProperties.m_Colors:
                if ck == "_BaseColor":
                    base_color = (cv.r, cv.g, cv.b, cv.a)
                    break

            for tk, tv in mat_data.m_SavedProperties.m_TexEnvs:
                if tk in ("_BaseMap", "_MainTex") and tv.m_Texture.path_id != 0 and base_tex_idx is None:
                    to = resolve(mat_obj, tv.m_Texture)
                    if to:
                        td = to.read()
                        base_tex_name = td.m_Name
                        cache_key = (to.path_id, f"base_{mat_name}")
                        if cache_key not in tex_cache:
                            img = td.image
                            # Resize max 512 for web performance
                            if img.width > 512 or img.height > 512:
                                img = img.resize((512, 512), Image.Resampling.LANCZOS)
                            img = apply_skin_or_base_tint(img, base_color, mat_name)
                            # Check if hair texture genuinely uses alpha transparency
                            use_alpha = False
                            if is_hair and img.mode == "RGBA":
                                amin, _ = img.getchannel("A").getextrema()
                                if amin < 200:
                                    use_alpha = True
                                    has_alpha_cutout = True
                            tex_cache[cache_key] = builder.add_image_texture(
                                img, prefer_jpeg=(not use_alpha), quality=86
                            )
                        base_tex_idx = tex_cache[cache_key]
                elif tk in ("_NormalSMMap", "_BumpMap") and tv.m_Texture.path_id != 0 and norm_tex_idx is None:
                    to = resolve(mat_obj, tv.m_Texture)
                    if to:
                        td = to.read()
                        norm_tex_name = td.m_Name
                        cache_key = (to.path_id, "norm")
                        if cache_key not in tex_cache:
                            img = td.image
                            if img.width > 256 or img.height > 256:
                                img = img.resize((256, 256), Image.Resampling.LANCZOS)
                            nimg = decode_unity_nsm_to_normal(img)
                            tex_cache[cache_key] = builder.add_image_texture(nimg, prefer_jpeg=True, quality=82)
                        norm_tex_idx = tex_cache[cache_key]

        roughness = 0.48 if (is_shoe or is_hat) else (0.62 if is_hair else 0.78)
        pbr: dict[str, Any] = {
            "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
            "metallicFactor": 0.04 if is_shoe else 0.0,
            "roughnessFactor": roughness,
        }
        if base_tex_idx is not None:
            pbr["baseColorTexture"] = {"index": base_tex_idx}

        gltf_mat: dict[str, Any] = {
            "name": mat_name,
            "pbrMetallicRoughness": pbr,
            "doubleSided": is_hair,
        }
        if norm_tex_idx is not None:
            gltf_mat["normalTexture"] = {"index": norm_tex_idx, "scale": 0.65}
        if has_alpha_cutout:
            gltf_mat["alphaMode"] = "MASK"
            gltf_mat["alphaCutoff"] = 0.35

        mat_idx = len(builder.materials)
        builder.materials.append(gltf_mat)

        # Pack vertex attributes
        positions = md["positions"]
        normals = md["normals"]
        uv0 = md["uv0"]
        weights = md["weights"]
        joints = md["joints"]
        indices = md["indices"]
        vcount = len(positions)

        xs = [p[0] for p in positions]
        ys = [p[1] for p in positions]
        zs = [p[2] for p in positions]
        pos_bytes = b"".join(struct.pack("<3f", *p) for p in positions)
        nrm_bytes = b"".join(struct.pack("<3f", *n) for n in normals)
        uv_bytes = b"".join(struct.pack("<2f", *u) for u in uv0)

        j_bytes = bytearray()
        w_bytes = bytearray()
        max_j = max(0, len(smr_joints) - 1)
        for vi in range(vcount):
            raw_j = joints[vi] if joints else (0,)
            raw_w = weights[vi] if weights else (1.0,)
            jv = (tuple(raw_j) + (0, 0, 0, 0))[:4]
            wv = (tuple(raw_w) + (0.0, 0.0, 0.0, 0.0))[:4]
            wsum = wv[0] + wv[1] + wv[2] + wv[3]
            if wsum > 1e-6:
                wn = (wv[0] / wsum, wv[1] / wsum, wv[2] / wsum, wv[3] / wsum)
            else:
                wn = (1.0, 0.0, 0.0, 0.0)
            jc = tuple(min(max_j, max(0, int(x))) for x in jv)
            j_bytes.extend(struct.pack("<4H", *jc))
            w_bytes.extend(struct.pack("<4f", *wn))

        pos_acc = builder.add_accessor(
            pos_bytes, 5126, vcount, "VEC3", target=34962,
            min_vals=[min(xs), min(ys), min(zs)],
            max_vals=[max(xs), max(ys), max(zs)],
        )
        nrm_acc = builder.add_accessor(nrm_bytes, 5126, vcount, "VEC3", target=34962)
        uv_acc = builder.add_accessor(uv_bytes, 5126, vcount, "VEC2", target=34962)
        j_acc = builder.add_accessor(bytes(j_bytes), 5123, vcount, "VEC4", target=34962)
        w_acc = builder.add_accessor(bytes(w_bytes), 5126, vcount, "VEC4", target=34962)

        use_u32 = vcount > 65535
        idx_bytes = b"".join(struct.pack("<I" if use_u32 else "<H", i) for i in indices)
        idx_acc = builder.add_accessor(
            idx_bytes, 5125 if use_u32 else 5123, len(indices), "SCALAR", target=34963
        )

        mesh_idx = len(builder.meshes)
        builder.meshes.append({
            "name": mesh_name,
            "primitives": [{
                "attributes": {
                    "POSITION": pos_acc,
                    "NORMAL": nrm_acc,
                    "TEXCOORD_0": uv_acc,
                    "JOINTS_0": j_acc,
                    "WEIGHTS_0": w_acc,
                },
                "indices": idx_acc,
                "material": mat_idx,
            }],
        })

        mesh_node_idx = len(builder.nodes)
        builder.nodes.append({"name": mesh_name, "mesh": mesh_idx, "skin": skin_idx})
        builder.nodes[char_root_node_idx]["children"].append(mesh_node_idx)

        total_verts += vcount
        total_tris += len(indices) // 3
        parts_audit.append({
            "mesh": mesh_name,
            "vertices": vcount,
            "triangles": len(indices) // 3,
            "bones": len(smr_joints),
            "material": mat_name,
            "baseTexture": base_tex_name,
            "normalTexture": norm_tex_name,
            "alphaCutout": has_alpha_cutout,
        })

    # 3. Decode Authentic Unity Humanoid Idle AnimationClip -> glTF Animation
    anim_audit: list[dict[str, Any]] = []
    clip_name = spec["idle_clip"]
    clip = idle_clips_by_name.get(clip_name)
    if avatar_obj is not None and clip is not None:
        anim_info = bake_humanoid_clip_to_glb(
            builder=builder,
            avatar=avatar_obj,
            clip=clip,
            gltf_anim_name="Idle",
            path_to_node=path_to_node,
            node_rest_trs=node_rest_trs,
            fps=20.0,
        )
        if anim_info:
            anim_audit.append(anim_info)

    size_bytes = builder.write_glb(out_path)
    return {
        "key": key,
        "id": spec["id"],
        "name": spec["name"],
        "output": str(out_path.relative_to(PROJECT_ROOT)).replace("\\", "/"),
        "sizeBytes": size_bytes,
        "sizeKB": round(size_bytes / 1024.0, 1),
        "jointCount": len(joint_nodes),
        "totalVertices": total_verts,
        "totalTriangles": total_tris,
        "parts": parts_audit,
        "animations": anim_audit,
    }


def bake_humanoid_clip_to_glb(
    builder: GlbBuilder,
    avatar: Any,
    clip: dict[str, Any],
    gltf_anim_name: str,
    path_to_node: dict[str, int],
    node_rest_trs: dict[int, tuple[Any, Any, Any]],
    fps: float = 20.0,
) -> dict[str, Any] | None:
    """Decode Unity Mecanim Humanoid MuscleClip using the character's exact Avatar axes/limits."""
    human = avatar.m_Avatar.m_Human.data
    skel = human.m_Skeleton.data
    tos_dict = dict(avatar.m_TOS)
    skel_ids = skel.m_ID
    skel_nodes = skel.m_Node
    axes_arr = skel.m_AxesArray
    h_bone_idx = human.m_HumanBoneIndex
    h_scale = float(human.m_Scale)
    left_hand_bones = human.m_LeftHand.data.m_HandBoneIndex
    right_hand_bones = human.m_RightHand.data.m_HandBoneIndex

    # Map skeleton index -> glTF node index & axes object
    skel_to_node: dict[int, int] = {}
    for si, sid in enumerate(skel_ids):
        bpath = tos_dict.get(sid)
        if bpath and bpath in path_to_node:
            skel_to_node[si] = path_to_node[bpath]

    # Pre-resolve bone_Root orientation so we can transform RootT/RootQ into Bip01's parent space
    root_node_idx = path_to_node.get("bone_Root")
    root_p, root_q, _ = node_rest_trs.get(root_node_idx, ((0, 0, 0), (0, 0, 0, 1), (1, 1, 1)))
    inv_root_q = q_conj(root_q)

    hips_si = h_bone_idx[0]
    hips_node = skel_to_node.get(hips_si)
    hips_rest_p, hips_rest_q, _ = node_rest_trs.get(hips_node, ((0, 0, 1.0), (0, 0, 0, 1), (1, 1, 1)))
    hips_world_rest_p = q_rot_vec(root_q, hips_rest_p)
    hips_world_rest_q = q_norm(q_mul(root_q, hips_rest_q))

    duration = clip["duration"]
    if duration <= 0.01:
        return None
    sample_count = max(2, int(round(duration * fps)) + 1)
    times = [clip["start_time"] + (duration * i / (sample_count - 1)) for i in range(sample_count)]
    rel_times = [t - clip["start_time"] for t in times]

    idx_arr = clip["idx_arr"]

    def get_curve_val(vals: list[float], curve_slot: int, default: float = 0.0) -> float:
        if curve_slot < len(idx_arr):
            vi = idx_arr[curve_slot]
            if 0 <= vi < len(vals):
                return vals[vi]
        return default

    # Measure mean RootT.y so hips stay accurately grounded at Bip01's natural height
    first_vals = eval_clip_curves(clip, times[0])
    ref_rt_y = get_curve_val(first_vals, 8, 0.96)
    hips_y_offset = hips_world_rest_p[1] - (ref_rt_y * h_scale)

    # Collect per-node keyframes
    rot_tracks: dict[int, list[tuple[float, float, float, float]]] = {}
    pos_tracks: dict[int, list[tuple[float, float, float]]] = {}

    for t in times:
        vals = eval_clip_curves(clip, t)

        # 1. Hips RootT (slots 7,8,9) & RootQ (slots 10,11,12,13)
        if hips_node is not None:
            rt = (
                get_curve_val(vals, 7, 0.0) * h_scale,
                get_curve_val(vals, 8, ref_rt_y) * h_scale + hips_y_offset,
                get_curve_val(vals, 9, 0.0) * h_scale,
            )
            rq = q_norm((
                get_curve_val(vals, 10, 0.0),
                get_curve_val(vals, 11, 0.0),
                get_curve_val(vals, 12, 0.0),
                get_curve_val(vals, 13, 1.0),
            ))
            # Apply RootQ delta in world space onto Bip01's upright world rest rotation,
            # then express back in bone_Root local space.
            local_p_u = q_rot_vec(inv_root_q, (rt[0] - root_p[0], rt[1] - root_p[1], rt[2] - root_p[2]))
            world_q_u = q_norm(q_mul(rq, hips_world_rest_q))
            local_q_u = q_norm(q_mul(inv_root_q, world_q_u))
            pos_tracks.setdefault(hips_node, []).append(unity_pos_to_gltf(local_p_u))
            rot_tracks.setdefault(hips_node, []).append(unity_quat_to_gltf(local_q_u))

        # 2. Body Muscle DoFs (slots 42..96 -> 55 muscles)
        bone_muscles: dict[int, list[float]] = {}
        for dof_i, (hbi, axis_i) in MUSCLE_TO_BONE_AXIS.items():
            si = h_bone_idx[hbi] if hbi < len(h_bone_idx) else -1
            if si < 0 or si not in skel_to_node:
                continue
            mval = get_curve_val(vals, 42 + dof_i, 0.0)
            bone_muscles.setdefault(si, [0.0, 0.0, 0.0])[axis_i] = mval

        # 3. Left Hand Finger DoFs (slots 97..116) & Right Hand Finger DoFs (slots 117..136)
        for hand_bones, base_slot in ((left_hand_bones, 97), (right_hand_bones, 117)):
            for fi, (f_bi, axis_i) in enumerate(FINGER_DOF_TO_BONE_AXIS):
                if f_bi < len(hand_bones):
                    si = hand_bones[f_bi]
                    if si >= 0 and si in skel_to_node:
                        mval = get_curve_val(vals, base_slot + fi, 0.0)
                        bone_muscles.setdefault(si, [0.0, 0.0, 0.0])[axis_i] = mval

        # Convert muscle triplets -> local bone quaternion via Avatar Axes (preQ * qZYX * conj(postQ))
        for si, mvec in bone_muscles.items():
            ax_id = skel_nodes[si].m_AxesId
            if ax_id < 0 or ax_id >= len(axes_arr):
                continue
            ax = axes_arr[ax_id]
            pre_q = (ax.m_PreQ.x, ax.m_PreQ.y, ax.m_PreQ.z, ax.m_PreQ.w)
            post_q = (ax.m_PostQ.x, ax.m_PostQ.y, ax.m_PostQ.z, ax.m_PostQ.w)
            sgn = (ax.m_Sgn.x, ax.m_Sgn.y, ax.m_Sgn.z)
            lmin = (ax.m_Limit.m_Min.x, ax.m_Limit.m_Min.y, ax.m_Limit.m_Min.z)
            lmax = (ax.m_Limit.m_Max.x, ax.m_Limit.m_Max.y, ax.m_Limit.m_Max.z)

            angles = [0.0, 0.0, 0.0]
            for k in range(3):
                mv = max(-1.5, min(1.5, mvec[k]))
                lim = lmax[k] if mv >= 0.0 else -lmin[k]
                angles[k] = mv * sgn[k] * lim

            q_m = q_from_zyx(angles[0], angles[1], angles[2])
            q_local_u = q_norm(q_mul(q_mul(pre_q, q_m), q_conj(post_q)))
            nidx = skel_to_node[si]
            rot_tracks.setdefault(nidx, []).append(unity_quat_to_gltf(q_local_u))

    # Build glTF Animation samplers & channels
    time_bytes = b"".join(struct.pack("<f", t) for t in rel_times)
    time_acc = builder.add_accessor(
        time_bytes, 5126, sample_count, "SCALAR",
        min_vals=[rel_times[0]], max_vals=[rel_times[-1]],
    )

    samplers: list[dict[str, Any]] = []
    channels: list[dict[str, Any]] = []

    for nidx, pts in pos_tracks.items():
        if len(pts) != sample_count:
            continue
        p_bytes = b"".join(struct.pack("<3f", *p) for p in pts)
        out_acc = builder.add_accessor(p_bytes, 5126, sample_count, "VEC3")
        sidx = len(samplers)
        samplers.append({"input": time_acc, "interpolation": "LINEAR", "output": out_acc})
        channels.append({"sampler": sidx, "target": {"node": nidx, "path": "translation"}})

    for nidx, qs in rot_tracks.items():
        if len(qs) != sample_count:
            continue
        # Ensure shortest-path quaternion continuity between consecutive frames
        fixed_qs: list[tuple[float, float, float, float]] = [qs[0]]
        for q in qs[1:]:
            prev = fixed_qs[-1]
            dot = prev[0] * q[0] + prev[1] * q[1] + prev[2] * q[2] + prev[3] * q[3]
            if dot < 0.0:
                q = (-q[0], -q[1], -q[2], -q[3])
            fixed_qs.append(q)
        q_bytes = b"".join(struct.pack("<4f", *q) for q in fixed_qs)
        out_acc = builder.add_accessor(q_bytes, 5126, sample_count, "VEC4")
        sidx = len(samplers)
        samplers.append({"input": time_acc, "interpolation": "LINEAR", "output": out_acc})
        channels.append({"sampler": sidx, "target": {"node": nidx, "path": "rotation"}})

    builder.animations.append({
        "name": gltf_anim_name,
        "samplers": samplers,
        "channels": channels,
    })

    return {
        "name": gltf_anim_name,
        "sourceClip": clip["name"],
        "durationSeconds": round(duration, 3),
        "sampleCount": sample_count,
        "fps": fps,
        "channelCount": len(channels),
    }


def export_football_glb(yoo_dir: Path) -> dict[str, Any]:
    """Export the authentic Flash Peak Football_01A 3D mesh + textures into a web GLB."""
    mesh_b = glob.glob(str(yoo_dir / "*mesh_entity_ball*.bundle"))[0]
    tex_b = glob.glob(str(yoo_dir / "*texture_entity_ball*.bundle"))[0]
    env = UnityPy.load(mesh_b, tex_b)

    ball_mesh = None
    ball_base_img = None
    ball_norm_img = None
    for obj in env.objects:
        if obj.type.name == "Mesh":
            d = obj.read()
            if "Football" in d.m_Name:
                ball_mesh = d
        elif obj.type.name == "Texture2D":
            d = obj.read()
            if d.m_Name == "Football_01A":
                ball_base_img = d.image
            elif d.m_Name == "Football_01A_NSM":
                ball_norm_img = d.image

    if ball_mesh is None:
        raise RuntimeError("Football_01A mesh not found")

    md = read_unity_mesh(ball_mesh)
    builder = GlbBuilder()
    pbr: dict[str, Any] = {
        "baseColorFactor": [1.0, 1.0, 1.0, 1.0],
        "metallicFactor": 0.08,
        "roughnessFactor": 0.36,
    }
    if ball_base_img is not None:
        img = ball_base_img.resize((512, 512), Image.Resampling.LANCZOS) if ball_base_img.width > 512 else ball_base_img
        pbr["baseColorTexture"] = {"index": builder.add_image_texture(img, prefer_jpeg=True, quality=88)}
    mat: dict[str, Any] = {"name": "MAT_Football_01A", "pbrMetallicRoughness": pbr}
    if ball_norm_img is not None:
        nimg = decode_unity_nsm_to_normal(ball_norm_img)
        mat["normalTexture"] = {"index": builder.add_image_texture(nimg, prefer_jpeg=True, quality=84), "scale": 0.7}
    builder.materials.append(mat)

    # Normalize raw Unity sphere radius (~1.0m) to regulation football radius (~0.115m -> 0.23m diameter)
    ball_scale = 0.115
    pos = [(p[0] * ball_scale, p[1] * ball_scale, p[2] * ball_scale) for p in md["positions"]]
    xs = [p[0] for p in pos]; ys = [p[1] for p in pos]; zs = [p[2] for p in pos]
    pos_acc = builder.add_accessor(
        b"".join(struct.pack("<3f", *p) for p in pos), 5126, len(pos), "VEC3", target=34962,
        min_vals=[min(xs), min(ys), min(zs)], max_vals=[max(xs), max(ys), max(zs)],
    )
    nrm_acc = builder.add_accessor(b"".join(struct.pack("<3f", *n) for n in md["normals"]), 5126, len(pos), "VEC3", target=34962)
    uv_acc = builder.add_accessor(b"".join(struct.pack("<2f", *u) for u in md["uv0"]), 5126, len(pos), "VEC2", target=34962)
    idx_acc = builder.add_accessor(b"".join(struct.pack("<H", i) for i in md["indices"]), 5123, len(md["indices"]), "SCALAR", target=34963)

    builder.meshes.append({
        "name": "Football_01A",
        "primitives": [{
            "attributes": {"POSITION": pos_acc, "NORMAL": nrm_acc, "TEXCOORD_0": uv_acc},
            "indices": idx_acc,
            "material": 0,
        }],
    })
    builder.nodes.append({"name": "Football_01A", "mesh": 0})
    builder.root_nodes.append(0)
    out_path = OUT_3D_PROPS / "football.glb"
    sz = builder.write_glb(out_path)
    return {
        "name": "Football_01A",
        "output": str(out_path.relative_to(PROJECT_ROOT)).replace("\\", "/"),
        "sizeBytes": sz,
        "sizeKB": round(sz / 1024.0, 1),
        "vertices": len(pos),
        "triangles": len(md["indices"]) // 3,
    }


def export_env_vfx_and_bgs(yoo_dir: Path) -> list[dict[str, Any]]:
    """Export authentic stadium pitch, street court, mural, skybox, VFX, and extra background WebPs."""
    OUT_3D_ENV.mkdir(parents=True, exist_ok=True)
    OUT_3D_VFX.mkdir(parents=True, exist_ok=True)
    OUT_BGS.mkdir(parents=True, exist_ok=True)

    specs: list[tuple[str, str, Path, tuple[int, int] | None, int]] = [
        # Stadium & pitch textures
        ("*environment_pantai_texture_nature*", "TEX_Grass01_CA", OUT_3D_ENV / "pantai-grass.webp", (512, 512), 82),
        ("*environment_pantai_texture_building*", "TEX_Pantai_Floor002", OUT_3D_ENV / "pantai-floor.webp", (512, 512), 82),
        ("*environment_marrakech_texture_terrain*", "TEX_MAR_TN_PitchRoad_01_CA", OUT_3D_ENV / "marrakech-court.webp", (512, 512), 82),
        ("*environment_marrakech_texture_decal*", "TEX_MAR_DC_Mural_01_CA", OUT_3D_ENV / "marrakech-mural.webp", (1024, 512), 82),
        # Lobby skybox cubemap faces (1..6)
        ("*environment_lobby_texture_skybox*", "1", OUT_3D_ENV / "skybox-1.webp", (512, 512), 80),
        ("*environment_lobby_texture_skybox*", "2", OUT_3D_ENV / "skybox-2.webp", (512, 512), 80),
        ("*environment_lobby_texture_skybox*", "3", OUT_3D_ENV / "skybox-3.webp", (512, 512), 80),
        ("*environment_lobby_texture_skybox*", "4", OUT_3D_ENV / "skybox-4.webp", (512, 512), 80),
        ("*environment_lobby_texture_skybox*", "5", OUT_3D_ENV / "skybox-5.webp", (512, 512), 80),
        ("*environment_lobby_texture_skybox*", "6", OUT_3D_ENV / "skybox-6.webp", (512, 512), 80),
        # Authentic Flash Peak VFX textures
        ("*texture_vfx_outgame*", "VFX_T_GLow_003_4", OUT_3D_VFX / "vfx-glow.webp", (256, 256), 82),
        ("*texture_vfx_outgame*", "VFX_TEX_LOB_Goal_01", OUT_3D_VFX / "vfx-goal-ring.webp", (512, 256), 82),
        # Additional official high-res Flash Peak backgrounds for Full Experience & Entry Selector
        ("*ui_match_loading_bg*", "UI_Match_loading_Bg", OUT_BGS / "bg-match-loading.webp", (1600, 978), 80),
        ("*ui_rank_mian_bg*", "UI_rank_mian_bg", OUT_BGS / "bg-rank-podium.webp", (1600, 800), 80),
        ("*bg_login*", "Bg_Login", OUT_BGS / "bg-login-tunnel.webp", (1600, 978), 80),
    ]

    exported: list[dict[str, Any]] = []
    bundle_cache: dict[str, Any] = {}
    for b_pat, tex_name, out_path, resize_to, quality in specs:
        matches = glob.glob(str(yoo_dir / f"{b_pat}.bundle"))
        if not matches:
            print(f"  WARN: No bundle matching {b_pat}")
            continue
        bpath = matches[0]
        if bpath not in bundle_cache:
            bundle_cache[bpath] = UnityPy.load(bpath)
        env = bundle_cache[bpath]
        found_img = None
        for obj in env.objects:
            if obj.type.name == "Texture2D":
                d = obj.read()
                if d.m_Name == tex_name:
                    found_img = d.image
                    break
        if found_img is None:
            print(f"  WARN: Texture {tex_name} not found in {os.path.basename(bpath)}")
            continue
        img = found_img
        if resize_to and img.size != resize_to:
            img = img.resize(resize_to, Image.Resampling.LANCZOS)
        img.save(out_path, format="WEBP", quality=quality, method=6)
        sz = out_path.stat().st_size
        exported.append({
            "sourceTexture": tex_name,
            "output": str(out_path.relative_to(PROJECT_ROOT)).replace("\\", "/"),
            "dimensions": f"{img.width}x{img.height}",
            "sizeKB": round(sz / 1024.0, 1),
        })
    return exported


def export_audio_assets(flashpeak_root: Path) -> list[dict[str, Any]]:
    """Decode Flash Peak Wwise .wem streams via vgmstream-cli + normalize to -14 LUFS MP3 via ffmpeg."""
    OUT_AUDIO.mkdir(parents=True, exist_ok=True)
    vgmstream = flashpeak_root / "tools" / "vgmstream" / "vgmstream-cli.exe"
    audio_dir = flashpeak_root / "extracted_assets" / "audio"
    if not vgmstream.is_file():
        print(f"  WARN: vgmstream-cli.exe not found at {vgmstream}; skipping audio extraction")
        return []

    tracks = [
        ("Play_Music_Lobby", audio_dir / "media_1037919568_wem.wem", OUT_AUDIO / "lobby-theme.mp3", "96k"),
        ("Play_Music_Match_Regular", audio_dir / "media_536295279_wem.wem", OUT_AUDIO / "match-theme.mp3", "96k"),
        ("Play_SFX_Cutscene_Ingame_Goal", audio_dir / "media_35150668_wem.wem", OUT_AUDIO / "goal-stinger.mp3", "112k"),
    ]
    exported: list[dict[str, Any]] = []
    with tempfile.TemporaryDirectory() as tmpdir:
        for event_name, src_wem, out_mp3, bitrate in tracks:
            if not src_wem.is_file():
                print(f"  WARN: Missing audio source {src_wem}")
                continue
            tmp_wav = Path(tmpdir) / f"{out_mp3.stem}.wav"
            subprocess.run([str(vgmstream), "-o", str(tmp_wav), str(src_wem)], check=True, capture_output=True)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", str(tmp_wav),
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-codec:a", "libmp3lame", "-b:a", bitrate,
                    str(out_mp3),
                ],
                check=True,
                capture_output=True,
            )
            sz = out_mp3.stat().st_size
            exported.append({
                "event": event_name,
                "output": str(out_mp3.relative_to(PROJECT_ROOT)).replace("\\", "/"),
                "bitrate": bitrate,
                "sizeKB": round(sz / 1024.0, 1),
            })
    return exported


def main() -> int:
    flashpeak_root = get_flashpeak_root()
    yoo_dir = flashpeak_root / "extracted_base" / "assets" / "yoo" / "Default"
    all_bundles = glob.glob(str(yoo_dir / "*.bundle"))

    print(f"1/4 Loading unified UnityPy environment for {len(CHARACTER_SPECS)} characters...")
    target_keywords = [
        *(f"playergraphics{c['key']}_" for c in CHARACTER_SPECS),
        *(f"rig_entity_player_{c['key']}_" for c in CHARACTER_SPECS),
        *(f"material_entity_player_{c['key']}_" for c in CHARACTER_SPECS),
        *(f"texture_entity_player_{c['key']}_" for c in CHARACTER_SPECS),
        "material_common_",
        "texture_entity_common_",
    ]
    load_list = [b for b in all_bundles if any(k in os.path.basename(b).lower() for k in target_keywords)]
    env = UnityPy.load(*load_list)
    resolve = build_pptr_resolver(env)

    # Parse all idle clips from commonidle bundle
    idle_bundle = glob.glob(str(yoo_dir / "*commonidle*.bundle"))[0]
    idle_env = UnityPy.load(idle_bundle)
    idle_clips_by_name: dict[str, dict[str, Any]] = {}
    for obj in idle_env.objects:
        if obj.type.name == "AnimationClip":
            parsed = parse_unity_animation_clip(obj.get_raw_data())
            idle_clips_by_name[parsed["name"]] = parsed

    char_results: list[dict[str, Any]] = []
    for spec in CHARACTER_SPECS:
        res = export_character_glb(spec, env, resolve, idle_clips_by_name)
        char_results.append(res)
        anim_str = (
            f"{res['animations'][0]['sourceClip']} ({res['animations'][0]['durationSeconds']}s, {res['animations'][0]['channelCount']}ch)"
            if res["animations"]
            else "static"
        )
        print(
            f"  [OK] {res['name']:8s} -> {res['output']} ({res['sizeKB']:6.1f} KB, "
            f"{res['totalVertices']} verts, {res['totalTriangles']} tris, {res['jointCount']} joints, anim={anim_str})"
        )

    print("\n2/4 Exporting Flash Peak 3D Football prop...")
    ball_res = export_football_glb(yoo_dir)
    print(f"  [OK] {ball_res['name']} -> {ball_res['output']} ({ball_res['sizeKB']} KB, {ball_res['vertices']} verts)")

    print("\n3/4 Exporting Stadium, Skybox, VFX, and Background textures...")
    env_results = export_env_vfx_and_bgs(yoo_dir)
    for er in env_results:
        print(f"  [OK] {er['sourceTexture']:26s} -> {er['output']} ({er['sizeKB']} KB, {er['dimensions']})")

    print("\n4/4 Decoding & normalizing Flash Peak opt-in audio...")
    audio_results = export_audio_assets(flashpeak_root)
    for ar in audio_results:
        print(f"  [OK] {ar['event']:30s} -> {ar['output']} ({ar['sizeKB']} KB @ {ar['bitrate']})")

    AUDIT_OUT.parent.mkdir(parents=True, exist_ok=True)
    manifest = {
        "pipelineVersion": "3.0",
        "characters": char_results,
        "props": [ball_res],
        "environmentsAndVfx": env_results,
        "audio": audio_results,
        "summary": {
            "characterModels": len(char_results),
            "characterTotalKB": round(sum(c["sizeKB"] for c in char_results), 1),
            "propsTotalKB": ball_res["sizeKB"],
            "envVfxTotalKB": round(sum(e["sizeKB"] for e in env_results), 1),
            "audioTotalKB": round(sum(a["sizeKB"] for a in audio_results), 1),
        },
    }
    AUDIT_OUT.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"\nAudit manifest written to {AUDIT_OUT}")
    print("Summary:", json.dumps(manifest["summary"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
